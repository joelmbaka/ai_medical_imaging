# Vertex AI MedGemma Setup Guide

## Prerequisites

1. **Google Cloud Account**: Create a Google Cloud account if you don't have one
2. **Project Setup**: Create a new Google Cloud project for your medical imaging app
3. **Billing**: Enable billing on your project (required for Vertex AI)

## Step 1: Enable Required APIs

Run these commands in Google Cloud Shell or with gcloud CLI:

```bash
# Enable Vertex AI API
gcloud services enable aiplatform.googleapis.com

# Enable Container Registry API (for custom models)
gcloud services enable containerregistry.googleapis.com

# Enable Cloud Storage API (for model artifacts)
gcloud services enable storage.googleapis.com
```

## Step 2: Set Up Authentication

### Option A: Service Account (Recommended for Production)
```bash
# Create service account
gcloud iam service-accounts create medgemma-service-account \
    --description="Service account for MedGemma AI medical imaging app" \
    --display-name="MedGemma Service Account"

# Grant necessary permissions
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
    --member="serviceAccount:medgemma-service-account@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/aiplatform.user"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
    --member="serviceAccount:medgemma-service-account@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/storage.objectViewer"

# Create and download key
gcloud iam service-accounts keys create medgemma-key.json \
    --iam-account=medgemma-service-account@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

### Option B: Application Default Credentials (for Development)
```bash
gcloud auth application-default login
```

## Step 3: Deploy MedGemma to Vertex AI

### Using Google Cloud Console:

1. **Navigate to Vertex AI Model Garden**:
   - Go to: https://console.cloud.google.com/vertex-ai/model-garden
   - Search for "MedGemma"

2. **Deploy MedGemma 4B Multimodal**:
   - Click on "MedGemma 4B Multimodal"
   - Click "Deploy"
   - Choose your region (us-central1 recommended)
   - Configure:
     - **Endpoint name**: `medgemma-4b-endpoint`
     - **Machine type**: `n1-standard-4` (minimum)
     - **Accelerator**: `NVIDIA_TESLA_T4` (1 GPU)
     - **Min replicas**: 1
     - **Max replicas**: 3

3. **Note the Endpoint Details**:
   - Save the endpoint ID and region
   - These will be used in your backend code

### Using Python SDK (Alternative):

```python
from google.cloud import aiplatform

# Initialize Vertex AI
aiplatform.init(
    project="YOUR_PROJECT_ID",
    location="us-central1"
)

# Deploy model
model = aiplatform.Model.upload(
    display_name="medgemma-4b-multimodal",
    artifact_uri="gs://vertex-model-garden-public-us/medgemma/medgemma-4b-multimodal",
    serving_container_image_uri="us-docker.pkg.dev/vertex-ai/vertex-vision-model-garden-dockers/medgemma-4b:latest"
)

endpoint = model.deploy(
    machine_type="n1-standard-4",
    accelerator_type="NVIDIA_TESLA_T4",
    accelerator_count=1,
    min_replica_count=1,
    max_replica_count=3
)
```

## Step 4: Environment Configuration

Create a `.env` file in your backend directory:

```env
GOOGLE_CLOUD_PROJECT=your-project-id
VERTEX_AI_REGION=us-central1
MEDGEMMA_ENDPOINT_ID=your-endpoint-id
GOOGLE_APPLICATION_CREDENTIALS=./medgemma-key.json
```

## Expected Costs

**MedGemma 4B on Vertex AI**:
- **Compute**: ~$1.50/hour for n1-standard-4 + T4 GPU
- **Inference**: ~$0.01-0.05 per image analysis
- **Storage**: Minimal for model hosting

**Optimization Tips**:
- Use autoscaling (min=0, max=3) to reduce costs during low usage
- Consider regional proximity to reduce latency
- Monitor usage with Cloud Monitoring

## Security Considerations

1. **HIPAA Compliance**: Vertex AI is HIPAA compliant when configured properly
2. **Data Encryption**: All data is encrypted in transit and at rest
3. **Access Control**: Use IAM roles to restrict access
4. **Audit Logging**: Enable Cloud Audit Logs for compliance

## Next Steps

1. Deploy the endpoint using the instructions above
2. Update your backend code with the endpoint details
3. Test the integration with sample medical images
4. Implement proper error handling and monitoring

## Troubleshooting

**Common Issues**:
- **Quota exceeded**: Request quota increase for GPUs in your region
- **Permission denied**: Ensure service account has proper IAM roles
- **Model not found**: Verify the model is available in your region
- **High latency**: Consider deploying closer to your users

**Monitoring**:
- Use Vertex AI Model Monitoring for performance tracking
- Set up alerts for high error rates or latency
- Monitor costs with Cloud Billing alerts
