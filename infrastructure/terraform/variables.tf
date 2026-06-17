variable "namespace" {
  description = "Existing Kubernetes namespace where all resources are deployed. This module does not create namespaces."
  type        = string
  default     = "neighborbuy"

  validation {
    condition     = var.namespace == "neighborbuy"
    error_message = "This deployment is restricted to the existing neighborbuy namespace."
  }
}

variable "app_name" {
  description = "Logical application name used in common Kubernetes labels."
  type        = string
  default     = "neighborbuy"
}

variable "backend_name" {
  description = "Name used for the backend Deployment, Service, and labels."
  type        = string
  default     = "neighborbuy-backend"
}

variable "frontend_name" {
  description = "Name used for the frontend Deployment, Service, and labels."
  type        = string
  default     = "neighborbuy-frontend"
}

variable "node_env" {
  description = "Runtime environment for the backend."
  type        = string
  default     = "production"

  validation {
    condition     = contains(["local", "development", "staging", "production"], var.node_env)
    error_message = "node_env must be local, development, staging, or production."
  }
}

variable "cors_origins" {
  description = "Comma-separated list of allowed browser origins for backend CORS."
  type        = string
  default     = "https://neighborbuy.cssa366.jala.university,http://neighborbuy.cssa366.jala.university"
}

variable "backend_image_repository" {
  description = "Docker image repository for the backend."
  type        = string
  default     = "registry.gitlab.com/jala-university1/cohort-2/es.cssa-366.ga.t1.26.m3/sb/x-force/backend"
}

variable "backend_image_tag" {
  description = "Docker image tag for the backend."
  type        = string
  default     = "latest"
}

variable "backend_image_pull_policy" {
  description = "Image pull policy for the backend container."
  type        = string
  default     = "IfNotPresent"
}

variable "backend_replicas" {
  description = "Initial backend replica count before HPA adjusts it."
  type        = number
  default     = 1
}

variable "backend_container_port" {
  description = "Port where the backend container listens."
  type        = number
  default     = 3000
}

variable "backend_service_port" {
  description = "Kubernetes Service port for the backend."
  type        = number
  default     = 3000
}

variable "backend_service_type" {
  description = "Kubernetes Service type for the backend."
  type        = string
  default     = "ClusterIP"
}

variable "backend_health_path" {
  description = "HTTP path used by backend health probes."
  type        = string
  default     = "/health"
}

variable "backend_cpu_request" {
  description = "Backend CPU request. Required for CPU utilization based HPA."
  type        = string
  default     = "100m"
}

variable "backend_memory_request" {
  description = "Backend memory request."
  type        = string
  default     = "128Mi"
}

variable "backend_cpu_limit" {
  description = "Backend CPU limit."
  type        = string
  default     = "500m"
}

variable "backend_memory_limit" {
  description = "Backend memory limit."
  type        = string
  default     = "512Mi"
}

variable "frontend_image_repository" {
  description = "Docker image repository for the frontend."
  type        = string
  default     = "registry.gitlab.com/jala-university1/cohort-2/es.cssa-366.ga.t1.26.m3/sb/x-force/frontend"
}

variable "frontend_image_tag" {
  description = "Docker image tag for the frontend."
  type        = string
  default     = "latest"
}

variable "frontend_image_pull_policy" {
  description = "Image pull policy for the frontend container."
  type        = string
  default     = "IfNotPresent"
}

variable "frontend_replicas" {
  description = "Initial frontend replica count before HPA adjusts it."
  type        = number
  default     = 1
}

variable "frontend_container_port" {
  description = "Port where the frontend container listens."
  type        = number
  default     = 80
}

variable "frontend_service_port" {
  description = "Kubernetes Service port for the frontend."
  type        = number
  default     = 80
}

variable "frontend_service_type" {
  description = "Kubernetes Service type for the frontend."
  type        = string
  default     = "ClusterIP"
}

variable "frontend_api_url" {
  description = "API URL exposed to the frontend runtime."
  type        = string
  default     = "http://api-neighborbuy.cssa366.jala.university/api"
}

variable "frontend_cpu_request" {
  description = "Frontend CPU request. Required for CPU utilization based HPA."
  type        = string
  default     = "50m"
}

variable "frontend_memory_request" {
  description = "Frontend memory request."
  type        = string
  default     = "64Mi"
}

variable "frontend_cpu_limit" {
  description = "Frontend CPU limit."
  type        = string
  default     = "250m"
}

variable "frontend_memory_limit" {
  description = "Frontend memory limit."
  type        = string
  default     = "256Mi"
}

variable "grafana_hostname" {
  description = "Public host name used by Traefik to expose Grafana."
  type        = string
  default     = "grafana-neighborbuy.cssa366.jala.university"
}

variable "grafana_root_url" {
  description = "External Grafana URL used to generate links and redirects."
  type        = string
  default     = "http://grafana-neighborbuy.cssa366.jala.university/"
}

variable "grafana_container_port" {
  description = "Port where Grafana listens inside the container."
  type        = number
  default     = 3000
}

variable "grafana_service_port" {
  description = "Kubernetes Service port for Grafana."
  type        = number
  default     = 3000
}

variable "grafana_service_type" {
  description = "Kubernetes Service type for Grafana."
  type        = string
  default     = "ClusterIP"
}

variable "enable_hpa" {
  description = "Create Horizontal Pod Autoscalers. Keep disabled in restricted shared clusters unless RBAC allows HPA resources."
  type        = bool
  default     = false
}

variable "hpa_min_replicas" {
  description = "Minimum replicas for both HPAs."
  type        = number
  default     = 1
}

variable "hpa_max_replicas" {
  description = "Maximum replicas for both HPAs."
  type        = number
  default     = 5
}

variable "hpa_target_cpu_utilization" {
  description = "Target average CPU utilization percentage for both HPAs."
  type        = number
  default     = 70
}

variable "mongodb_root_username" {
  description = "MongoDB root username. Set with TF_VAR_mongodb_root_username in CI/CD."
  type        = string
  sensitive   = true
  default     = "admin"
}

variable "mongodb_root_password" {
  description = "MongoDB root password. Set with TF_VAR_mongodb_root_password in CI/CD."
  type        = string
  sensitive   = true
  default     = "admin123"
}

variable "database_url" {
  description = "MongoDB connection string used by the backend. Set with TF_VAR_database_url in CI/CD."
  type        = string
  sensitive   = true
  default     = ""
}

variable "supabase_url" {
  description = "Supabase project URL. Set with TF_VAR_supabase_url in CI/CD."
  type        = string
  default     = ""
}

variable "supabase_anon_key" {
  description = "Supabase anon key. Set with TF_VAR_supabase_anon_key in CI/CD."
  type        = string
  sensitive   = true
  default     = ""
}

variable "supabase_service_role_key" {
  description = "Supabase service role key. Set with TF_VAR_supabase_service_role_key in CI/CD."
  type        = string
  sensitive   = true
  default     = ""
}

variable "supabase_storage_bucket" {
  description = "Supabase Storage bucket used by the application."
  type        = string
  default     = "NeighborBuy"
}

variable "ably_api_key" {
  description = "Ably API key used by the backend. Set with TF_VAR_ably_api_key in CI/CD."
  type        = string
  sensitive   = true
  default     = ""
}

variable "otel_disabled" {
  description = "Disable OpenTelemetry exporters when the shared namespace does not provide a collector."
  type        = bool
  default     = true
}

variable "gitlab_backend_deploy_username" {
  description = "GitLab registry deploy username for the backend."
  type        = string
  sensitive   = true
}

variable "gitlab_backend_deploy_token" {
  description = "GitLab registry deploy token for the backend."
  type        = string
  sensitive   = true
}

variable "gitlab_frontend_deploy_username" {
  description = "GitLab registry deploy username for the frontend."
  type        = string
  sensitive   = true
}

variable "gitlab_frontend_deploy_token" {
  description = "GitLab registry deploy token for the frontend."
  type        = string
  sensitive   = true
}
