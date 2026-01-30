#!/bin/bash
set -e

# ============================================
# Azure Static Web Apps Deployment Script
# Cost: FREE (using Free tier)
# ============================================

# Configuration - Modify these values
RESOURCE_GROUP="crm-dashboard-rg"
APP_NAME="crm-json-dashboard"
LOCATION="eastus"  # Choose: eastus, westus2, centralus, westeurope, eastasia

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  CRM Dashboard - Azure Deployment${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    echo -e "${RED}Error: Azure CLI is not installed${NC}"
    echo "Install it with: brew install azure-cli"
    echo "Or visit: https://docs.microsoft.com/cli/azure/install-azure-cli"
    exit 1
fi

# Check if logged in
echo -e "\n${BLUE}Checking Azure login status...${NC}"
if ! az account show &> /dev/null; then
    echo -e "${BLUE}Logging into Azure...${NC}"
    az login
fi

ACCOUNT=$(az account show --query name -o tsv)
echo -e "${GREEN}Logged in to: $ACCOUNT${NC}"

# Build the application
echo -e "\n${BLUE}Building application...${NC}"
npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}Error: Build failed - dist folder not found${NC}"
    exit 1
fi
echo -e "${GREEN}Build complete!${NC}"

# Create resource group
echo -e "\n${BLUE}Creating resource group: $RESOURCE_GROUP...${NC}"
az group create \
    --name $RESOURCE_GROUP \
    --location $LOCATION \
    --output none 2>/dev/null || true
echo -e "${GREEN}Resource group ready!${NC}"

# Check if Static Web App exists
echo -e "\n${BLUE}Checking for existing Static Web App...${NC}"
if az staticwebapp show --name $APP_NAME --resource-group $RESOURCE_GROUP &> /dev/null; then
    echo -e "${GREEN}Static Web App exists, deploying update...${NC}"

    # Get deployment token
    DEPLOYMENT_TOKEN=$(az staticwebapp secrets list \
        --name $APP_NAME \
        --resource-group $RESOURCE_GROUP \
        --query "properties.apiKey" -o tsv)

    # Deploy using SWA CLI
    if command -v swa &> /dev/null; then
        swa deploy dist --deployment-token $DEPLOYMENT_TOKEN --env production
    else
        echo "Installing SWA CLI..."
        npm install -g @azure/static-web-apps-cli
        swa deploy dist --deployment-token $DEPLOYMENT_TOKEN --env production
    fi
else
    echo -e "${BLUE}Creating new Static Web App (Free tier)...${NC}"

    # Create Static Web App
    az staticwebapp create \
        --name $APP_NAME \
        --resource-group $RESOURCE_GROUP \
        --location $LOCATION \
        --sku Free \
        --output none

    echo -e "${GREEN}Static Web App created!${NC}"

    # Get deployment token and deploy
    DEPLOYMENT_TOKEN=$(az staticwebapp secrets list \
        --name $APP_NAME \
        --resource-group $RESOURCE_GROUP \
        --query "properties.apiKey" -o tsv)

    # Install SWA CLI if needed
    if ! command -v swa &> /dev/null; then
        echo "Installing SWA CLI..."
        npm install -g @azure/static-web-apps-cli
    fi

    swa deploy dist --deployment-token $DEPLOYMENT_TOKEN --env production
fi

# Get the URL
URL=$(az staticwebapp show \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --query "defaultHostname" -o tsv)

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "\n${BLUE}Your app is live at:${NC}"
echo -e "${GREEN}https://$URL${NC}"
echo -e "\n${BLUE}Resource Group:${NC} $RESOURCE_GROUP"
echo -e "${BLUE}App Name:${NC} $APP_NAME"
echo -e "${BLUE}SKU:${NC} Free"
echo -e "${BLUE}Monthly Cost:${NC} \$0"
echo -e "\n${BLUE}To delete all resources:${NC}"
echo "az group delete --name $RESOURCE_GROUP --yes"
