output "namespace" {
  description = "Existing namespace where Terraform deploys the application."
  value       = var.namespace
}

output "backend_deployment_name" {
  description = "Backend Kubernetes Deployment name."
  value       = kubernetes_deployment.backend.metadata[0].name
}

output "backend_service_name" {
  description = "Backend Kubernetes Service name."
  value       = kubernetes_service.backend.metadata[0].name
}

output "backend_hpa_name" {
  description = "Backend Horizontal Pod Autoscaler name when enable_hpa is true."
  value       = var.enable_hpa ? kubernetes_horizontal_pod_autoscaler_v2.backend[0].metadata[0].name : null
}

output "frontend_deployment_name" {
  description = "Frontend Kubernetes Deployment name."
  value       = kubernetes_deployment.frontend.metadata[0].name
}

output "frontend_service_name" {
  description = "Frontend Kubernetes Service name."
  value       = kubernetes_service.frontend.metadata[0].name
}

output "frontend_hpa_name" {
  description = "Frontend Horizontal Pod Autoscaler name when enable_hpa is true."
  value       = var.enable_hpa ? kubernetes_horizontal_pod_autoscaler_v2.frontend[0].metadata[0].name : null
}

output "grafana_service_name" {
  description = "Grafana Kubernetes Service name."
  value       = "grafana"
}

output "grafana_hostname" {
  description = "Public hostname used to access Grafana."
  value       = var.grafana_hostname
}
