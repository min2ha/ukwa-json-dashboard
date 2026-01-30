import { useEffect, useRef, useState, useCallback } from 'react'
import * as d3 from 'd3'

function buildHierarchyData(collection, collapseTargets = true) {
  const buildNode = (item, type = 'collection') => {
    const node = {
      name: item['Collection or Subsection Name'] || item['Title of Target'] || 'Unknown',
      type,
      id: item['Collection ID'] || item['Record ID'],
      children: [],
      _children: null // For storing collapsed children
    }

    // Add subsections as children (always visible)
    if (item.subsections && item.subsections.length > 0) {
      node.children.push(...item.subsections.map(sub => buildNode(sub, 'subsection')))
    }

    // Add targets - collapsed by default
    if (item.targets && item.targets.length > 0) {
      const targetNodes = []

      if (item.targets.length <= 15) {
        // Show individual targets
        targetNodes.push(...item.targets.map(target => ({
          name: target['Title of Target'] || 'Untitled Target',
          type: 'target',
          id: target['Record ID'],
          url: target['Primary Seed'],
          licence: target['Licence Status'],
          children: [],
          _children: null
        })))
      } else {
        // Group targets by licence status
        const grouped = {}
        for (const target of item.targets) {
          const licence = target['Licence Status'] || 'Unknown'
          if (!grouped[licence]) grouped[licence] = []
          grouped[licence].push(target)
        }

        targetNodes.push(...Object.entries(grouped).map(([licence, targets]) => ({
          name: `${licence} (${targets.length})`,
          type: 'target-category',
          children: [],
          _children: targets.map(t => ({
            name: t['Title of Target'] || 'Untitled',
            type: 'target',
            id: t['Record ID'],
            children: [],
            _children: null
          }))
        })))
      }

      // Create targets container node
      if (targetNodes.length > 0) {
        const targetsContainer = {
          name: `Targets (${item.targets.length})`,
          type: 'target-group',
          isCollapsible: true,
          children: collapseTargets ? [] : targetNodes,
          _children: collapseTargets ? targetNodes : null
        }
        node.children.push(targetsContainer)
      }
    }

    return node
  }

  return buildNode(collection, 'root')
}

export default function HierarchyTree({ collection, width = 600, height = 500 }) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const gRef = useRef(null)
  const zoomRef = useRef(null)
  const [dimensions, setDimensions] = useState({ width, height })
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0, content: '' })
  const [treeData, setTreeData] = useState(null)
  const [updateCounter, setUpdateCounter] = useState(0)

  // Initialize tree data
  useEffect(() => {
    if (collection) {
      setTreeData(buildHierarchyData(collection, true))
    }
  }, [collection])

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width: containerWidth } = containerRef.current.getBoundingClientRect()
        setDimensions({
          width: Math.max(containerWidth - 40, 400),
          height: Math.max(500, window.innerHeight - 300)
        })
      }
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  // Toggle node expand/collapse
  const toggleNode = useCallback((d) => {
    if (d.data._children || d.data.children?.length > 0) {
      // Swap children and _children
      const temp = d.data.children
      d.data.children = d.data._children || []
      d.data._children = temp?.length > 0 ? temp : null
      setUpdateCounter(c => c + 1)
    }
  }, [])

  // Expand all nodes
  const expandAll = useCallback(() => {
    if (!treeData) return

    const expandNode = (node) => {
      if (node._children) {
        node.children = [...(node.children || []), ...node._children]
        node._children = null
      }
      if (node.children) {
        node.children.forEach(expandNode)
      }
    }

    expandNode(treeData)
    setUpdateCounter(c => c + 1)
  }, [treeData])

  // Collapse all target nodes
  const collapseAll = useCallback(() => {
    if (!treeData) return

    const collapseNode = (node) => {
      if (node.type === 'target-group' || node.type === 'target-category') {
        if (node.children && node.children.length > 0) {
          node._children = node.children
          node.children = []
        }
      }
      if (node.children) {
        node.children.forEach(collapseNode)
      }
      if (node._children) {
        node._children.forEach(collapseNode)
      }
    }

    collapseNode(treeData)
    setUpdateCounter(c => c + 1)
  }, [treeData])

  useEffect(() => {
    if (!treeData || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const { width: w, height: h } = dimensions
    const margin = { top: 40, right: 150, bottom: 40, left: 100 }
    const innerWidth = w - margin.left - margin.right
    const innerHeight = h - margin.top - margin.bottom

    const root = d3.hierarchy(treeData)

    // Calculate dynamic height based on visible node count
    const visibleNodes = root.descendants().length
    const dynamicHeight = Math.max(innerHeight, visibleNodes * 28)

    // Create tree layout
    const treeLayout = d3.tree()
      .size([dynamicHeight, innerWidth])
      .separation((a, b) => (a.parent === b.parent ? 1 : 1.5))

    treeLayout(root)

    // Update SVG size
    svg
      .attr('width', w)
      .attr('height', Math.max(h, dynamicHeight + margin.top + margin.bottom))

    // Create container group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    gRef.current = g

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.2, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

    zoomRef.current = zoom
    svg.call(zoom)
    svg.call(zoom.transform, d3.zoomIdentity.translate(margin.left, margin.top))

    // Color scale based on node type
    const colorScale = {
      'root': '#3b82f6',
      'collection': '#3b82f6',
      'subsection': '#8b5cf6',
      'target-group': '#10b981',
      'target-category': '#14b8a6',
      'target': '#f59e0b',
      'target-overflow': '#64748b'
    }

    // Draw links
    const linkGenerator = d3.linkHorizontal()
      .x(d => d.y)
      .y(d => d.x)

    g.selectAll('.link')
      .data(root.links())
      .join('path')
      .attr('class', 'link')
      .attr('d', linkGenerator)
      .attr('fill', 'none')
      .attr('stroke', '#475569')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.6)

    // Draw nodes
    const nodes = g.selectAll('.node')
      .data(root.descendants())
      .join('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.y},${d.x})`)

    // Node circles with click handler for collapsible nodes
    nodes.append('circle')
      .attr('r', d => {
        if (d.data.type === 'root') return 12
        if (d.data.type === 'subsection') return 8
        if (d.data.type === 'target-group' || d.data.type === 'target-category') return 10
        return 6
      })
      .attr('fill', d => colorScale[d.data.type] || '#64748b')
      .attr('stroke', d => {
        // Highlight collapsible nodes
        if (d.data._children || (d.data.type === 'target-group' && d.data.children?.length > 0) ||
            (d.data.type === 'target-category' && d.data.children?.length > 0)) {
          return '#fff'
        }
        return '#0f172a'
      })
      .attr('stroke-width', 2)
      .style('cursor', d => {
        if (d.data._children || d.data.type === 'target-group' || d.data.type === 'target-category') {
          return 'pointer'
        }
        return 'default'
      })
      .on('click', function(event, d) {
        event.stopPropagation()
        if (d.data._children || d.data.type === 'target-group' || d.data.type === 'target-category') {
          toggleNode(d)
        }
      })
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', function() {
            if (d.data.type === 'root') return 14
            if (d.data.type === 'subsection') return 10
            if (d.data.type === 'target-group' || d.data.type === 'target-category') return 12
            return 8
          })

        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect()
          setTooltip({
            show: true,
            x: event.clientX - rect.left,
            y: event.clientY - rect.top - 10,
            content: d.data.name,
            type: d.data.type,
            hasChildren: d.data._children?.length > 0,
            childCount: d.data._children?.length || 0
          })
        }
      })
      .on('mouseout', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', function() {
            if (d.data.type === 'root') return 12
            if (d.data.type === 'subsection') return 8
            if (d.data.type === 'target-group' || d.data.type === 'target-category') return 10
            return 6
          })
        setTooltip({ show: false, x: 0, y: 0, content: '' })
      })

    // Add +/- indicators for collapsible nodes
    nodes.filter(d => d.data._children ||
      ((d.data.type === 'target-group' || d.data.type === 'target-category') &&
       (d.data.children?.length > 0 || d.data._children?.length > 0)))
      .append('text')
      .attr('dy', '0.35em')
      .attr('x', 0)
      .attr('text-anchor', 'middle')
      .attr('fill', '#fff')
      .attr('font-size', '14px')
      .attr('font-weight', 'bold')
      .attr('pointer-events', 'none')
      .text(d => d.data._children ? '+' : '-')

    // Node labels
    nodes.append('text')
      .attr('dy', '0.35em')
      .attr('x', d => {
        const hasVisibleChildren = d.children && d.children.length > 0
        return hasVisibleChildren ? -18 : 18
      })
      .attr('text-anchor', d => {
        const hasVisibleChildren = d.children && d.children.length > 0
        return hasVisibleChildren ? 'end' : 'start'
      })
      .attr('fill', d => {
        if (d.data._children) return '#94a3b8' // Dimmed for collapsed
        return '#e2e8f0'
      })
      .attr('font-size', d => {
        if (d.data.type === 'root') return '13px'
        if (d.data.type === 'subsection') return '11px'
        return '10px'
      })
      .attr('font-weight', d => d.data.type === 'root' ? 'bold' : 'normal')
      .attr('font-style', d => d.data._children ? 'italic' : 'normal')
      .style('cursor', d => {
        if (d.data._children || d.data.type === 'target-group' || d.data.type === 'target-category') {
          return 'pointer'
        }
        return 'default'
      })
      .on('click', function(event, d) {
        event.stopPropagation()
        if (d.data._children || d.data.type === 'target-group' || d.data.type === 'target-category') {
          toggleNode(d)
        }
      })
      .text(d => {
        const maxLen = d.data.type === 'root' ? 40 : 30
        let label = d.data.name
        if (d.data._children) {
          label += ` [+${d.data._children.length}]`
        }
        return label.length > maxLen ? label.substring(0, maxLen) + '...' : label
      })

  }, [treeData, dimensions, updateCounter, toggleNode])

  if (!collection) {
    return (
      <div className="flex items-center justify-center h-64 text-dark-400">
        No collection data available
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[500px]">
      {/* Legend */}
      <div className="absolute top-2 left-2 z-10 bg-dark-900/90 rounded-lg p-3 border border-dark-700">
        <p className="text-xs text-dark-400 font-medium mb-2">Legend</p>
        <div className="space-y-1">
          {[
            { color: '#3b82f6', label: 'Collection' },
            { color: '#8b5cf6', label: 'Subsection' },
            { color: '#10b981', label: 'Target Group' },
            { color: '#f59e0b', label: 'Target' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-dark-300">{item.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2 border-t border-dark-600">
          <p className="text-xs text-dark-500">Click + to expand</p>
          <p className="text-xs text-dark-500">Click - to collapse</p>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
        {/* Expand/Collapse All */}
        <button
          onClick={expandAll}
          className="p-2 bg-dark-800 hover:bg-dark-700 rounded border border-dark-600 text-dark-300"
          title="Expand All"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>
        <button
          onClick={collapseAll}
          className="p-2 bg-dark-800 hover:bg-dark-700 rounded border border-dark-600 text-dark-300"
          title="Collapse All"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
          </svg>
        </button>

        <div className="h-px bg-dark-600 my-1" />

        {/* Zoom Controls */}
        <button
          onClick={() => {
            const svg = d3.select(svgRef.current)
            if (zoomRef.current) {
              svg.transition().duration(300).call(zoomRef.current.scaleBy, 1.3)
            }
          }}
          className="p-2 bg-dark-800 hover:bg-dark-700 rounded border border-dark-600 text-dark-300"
          title="Zoom In"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
        <button
          onClick={() => {
            const svg = d3.select(svgRef.current)
            if (zoomRef.current) {
              svg.transition().duration(300).call(zoomRef.current.scaleBy, 0.7)
            }
          }}
          className="p-2 bg-dark-800 hover:bg-dark-700 rounded border border-dark-600 text-dark-300"
          title="Zoom Out"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <button
          onClick={() => {
            const svg = d3.select(svgRef.current)
            if (zoomRef.current) {
              svg.transition().duration(300).call(
                zoomRef.current.transform,
                d3.zoomIdentity.translate(100, 40)
              )
            }
          }}
          className="p-2 bg-dark-800 hover:bg-dark-700 rounded border border-dark-600 text-dark-300"
          title="Reset View"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* Tooltip */}
      {tooltip.show && (
        <div
          className="absolute z-20 px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg shadow-lg pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <p className="text-sm text-dark-100 max-w-xs break-words">{tooltip.content}</p>
          <p className="text-xs text-dark-400 mt-1 capitalize">{tooltip.type?.replace('-', ' ')}</p>
          {tooltip.hasChildren && (
            <p className="text-xs text-accent-primary mt-1">Click to expand ({tooltip.childCount} items)</p>
          )}
        </div>
      )}

      {/* SVG Container */}
      <div className="overflow-auto scrollbar-thin rounded-lg border border-dark-700 bg-dark-950/50">
        <svg ref={svgRef} className="min-w-full" />
      </div>
    </div>
  )
}
