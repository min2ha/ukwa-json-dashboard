// Utility to load and process JSON collections

const JSON_FILES = [
  'Brexit - Collection Seed List JSON.json',
  'EU Referendum - Collection Seed List JSON.json',
  'Energy - Collection Seed List JSON.json',
  'European Parliament Elections 2009 - Collection Seed List JSON.json',
  'European Parliament Elections 2014 - Collection Seed List JSON.json',
  'European Parliament Elections 2019 - Collection Seed List JSON.json',
  'UK General Election 2005 - Collection Seed List JSON.json',
  'UK General Election 2010 - Collection Seed List JSON.json',
  'UK General Election 2015 - Collection Seed List JSON.json',
  'UK General Election 2017 - Collection Seed List JSON.json',
  'UK General Election 2019 - Collection Seed List JSON.json'
]

export async function loadAllCollections() {
  const collections = []

  for (const file of JSON_FILES) {
    try {
      const response = await fetch(`/data/${file}`)
      if (response.ok) {
        const data = await response.json()
        collections.push({
          ...data,
          fileName: file,
          slug: file.replace(' - Collection Seed List JSON.json', '').toLowerCase().replace(/\s+/g, '-')
        })
      }
    } catch (err) {
      console.warn(`Failed to load ${file}:`, err)
    }
  }

  return collections
}

// Count all targets in a collection including subsections
export function countTargets(collection) {
  let count = collection.targets?.length || 0

  if (collection.subsections) {
    for (const sub of collection.subsections) {
      count += countTargets(sub)
    }
  }

  return count
}

// Count all subsections recursively
export function countSubsections(collection) {
  let count = collection.subsections?.length || 0

  if (collection.subsections) {
    for (const sub of collection.subsections) {
      count += countSubsections(sub)
    }
  }

  return count
}

// Get all targets flattened from collection and subsections
export function getAllTargets(collection) {
  let targets = [...(collection.targets || [])]

  if (collection.subsections) {
    for (const sub of collection.subsections) {
      targets = [...targets, ...getAllTargets(sub)]
    }
  }

  return targets
}

// Get all subsections flattened
export function getAllSubsections(collection, parentName = '') {
  let subsections = []

  if (collection.subsections) {
    for (const sub of collection.subsections) {
      const fullPath = parentName ? `${parentName} > ${sub['Collection or Subsection Name']}` : sub['Collection or Subsection Name']
      subsections.push({
        ...sub,
        fullPath,
        parentCollection: collection['Collection or Subsection Name']
      })
      subsections = [...subsections, ...getAllSubsections(sub, fullPath)]
    }
  }

  return subsections
}

// Get unique values for a field across all targets
export function getUniqueValues(collections, field) {
  const values = new Set()

  for (const collection of collections) {
    const targets = getAllTargets(collection)
    for (const target of targets) {
      if (target[field]) {
        values.add(target[field])
      }
    }
  }

  return Array.from(values).sort()
}

// Get statistics for a collection
export function getCollectionStats(collection) {
  const targets = getAllTargets(collection)
  const subsections = getAllSubsections(collection)

  const licenceStats = {}
  const frequencyStats = {}
  const languageStats = {}

  for (const target of targets) {
    const licence = target['Licence Status'] || 'Unknown'
    licenceStats[licence] = (licenceStats[licence] || 0) + 1

    const frequency = target['Crawl Frequency'] || 'Unknown'
    frequencyStats[frequency] = (frequencyStats[frequency] || 0) + 1

    const language = target['Language'] || 'Unknown'
    languageStats[language] = (languageStats[language] || 0) + 1
  }

  return {
    totalTargets: targets.length,
    totalSubsections: subsections.length,
    licenceStats,
    frequencyStats,
    languageStats
  }
}

// Format date for display
export function formatDate(dateString) {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return dateString
  }
}

// Get licence status badge color
export function getLicenceColor(status) {
  const colors = {
    'GRANTED': 'success',
    'PENDING': 'warning',
    'QUEUED': 'info',
    'NOT_INITIATED': 'neutral',
    'REFUSED': 'danger'
  }
  return colors[status] || 'neutral'
}

// Search targets by query
export function searchTargets(targets, query) {
  if (!query) return targets

  const lowerQuery = query.toLowerCase()
  return targets.filter(target => {
    return (
      target['Title of Target']?.toLowerCase().includes(lowerQuery) ||
      target['Primary Seed']?.toLowerCase().includes(lowerQuery) ||
      target['Description']?.toLowerCase().includes(lowerQuery)
    )
  })
}

// Sort targets by field
export function sortTargets(targets, field, direction = 'asc') {
  return [...targets].sort((a, b) => {
    let aVal = a[field] || ''
    let bVal = b[field] || ''

    if (typeof aVal === 'string') aVal = aVal.toLowerCase()
    if (typeof bVal === 'string') bVal = bVal.toLowerCase()

    if (aVal < bVal) return direction === 'asc' ? -1 : 1
    if (aVal > bVal) return direction === 'asc' ? 1 : -1
    return 0
  })
}
