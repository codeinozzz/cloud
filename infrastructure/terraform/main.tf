terraform {
  required_version = ">= 1.7.0"

  backend "http" {}

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.36"
    }
  }
}

provider "kubernetes" {}

locals {
  common_labels = {
    "app.kubernetes.io/part-of"    = var.app_name
    "app.kubernetes.io/managed-by" = "terraform"
  }

  backend_labels = merge(local.common_labels, {
    "app.kubernetes.io/name"      = var.backend_name
    "app.kubernetes.io/component" = "backend"
  })

  frontend_labels = merge(local.common_labels, {
    "app.kubernetes.io/name"      = var.frontend_name
    "app.kubernetes.io/component" = "frontend"
  })

  grafana_labels = merge(local.common_labels, {
    "app.kubernetes.io/name"      = "grafana"
    "app.kubernetes.io/component" = "observability"
  })
}

resource "kubernetes_secret" "backend" {
  metadata {
    name      = "${var.backend_name}-secret"
    namespace = var.namespace
    labels    = local.backend_labels
  }

  type = "Opaque"

  data = {
    DB_URL                    = var.database_url
    SUPABASE_ANON_KEY         = var.supabase_anon_key
    SUPABASE_SERVICE_ROLE_KEY = var.supabase_service_role_key
    ABLY_API_KEY              = var.ably_api_key
  }
}

resource "kubernetes_secret" "gitlab_backend_registry" {
  metadata {
    name      = "gitlab-backend-registry-credentials"
    namespace = var.namespace
    labels    = local.backend_labels
  }

  type = "kubernetes.io/dockerconfigjson"

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        "registry.gitlab.com" = {
          username = trimspace(var.gitlab_backend_deploy_username)
          password = trimspace(var.gitlab_backend_deploy_token)
          auth     = base64encode("${trimspace(var.gitlab_backend_deploy_username)}:${trimspace(var.gitlab_backend_deploy_token)}")
        }
      }
    })
  }
}

resource "kubernetes_secret" "gitlab_frontend_registry" {
  metadata {
    name      = "gitlab-frontend-registry-credentials"
    namespace = var.namespace
    labels    = local.frontend_labels
  }

  type = "kubernetes.io/dockerconfigjson"

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        "registry.gitlab.com" = {
          username = trimspace(var.gitlab_frontend_deploy_username)
          password = trimspace(var.gitlab_frontend_deploy_token)
          auth     = base64encode("${trimspace(var.gitlab_frontend_deploy_username)}:${trimspace(var.gitlab_frontend_deploy_token)}")
        }
      }
    })
  }
}

resource "kubernetes_secret" "mongodb" {
  metadata {
    name      = "mongodb-secret"
    namespace = var.namespace
  }

  type = "Opaque"

  data = {
    MONGO_INITDB_ROOT_USERNAME = var.mongodb_root_username
    MONGO_INITDB_ROOT_PASSWORD = var.mongodb_root_password
  }
}

resource "kubernetes_deployment" "mongodb" {
  wait_for_rollout = false
  metadata {
    name      = "mongodb"
    namespace = var.namespace
    labels = {
      "app.kubernetes.io/name"      = "mongodb"
      "app.kubernetes.io/component" = "database"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        "app.kubernetes.io/name" = "mongodb"
      }
    }

    template {
      metadata {
        labels = {
          "app.kubernetes.io/name"      = "mongodb"
          "app.kubernetes.io/component" = "database"
        }
      }

      spec {
        container {
          name  = "mongodb"
          image = "mongo:6.0"

          port {
            name           = "mongodb"
            container_port = 27017
            protocol       = "TCP"
          }

          env_from {
            secret_ref {
              name = kubernetes_secret.mongodb.metadata[0].name
            }
          }

          resources {
            requests = {
              cpu    = "100m"
              memory = "256Mi"
            }
            limits = {
              cpu    = "500m"
              memory = "512Mi"
            }
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "mongodb" {
  metadata {
    name      = "mongodb"
    namespace = var.namespace
    labels = {
      "app.kubernetes.io/name"      = "mongodb"
      "app.kubernetes.io/component" = "database"
    }
  }

  spec {
    type = "ClusterIP"
    selector = {
      "app.kubernetes.io/name" = "mongodb"
    }

    port {
      name        = "mongodb"
      port        = 27017
      target_port = 27017
      protocol    = "TCP"
    }
  }
}

resource "kubernetes_deployment" "backend" {
  wait_for_rollout = false
  metadata {
    name      = var.backend_name
    namespace = var.namespace
    labels    = local.backend_labels
  }

  spec {
    replicas = var.backend_replicas

    selector {
      match_labels = local.backend_labels
    }

    template {
      metadata {
        labels = local.backend_labels
      }

      spec {

        image_pull_secrets {
          name = kubernetes_secret.gitlab_backend_registry.metadata[0].name
        }

        container {
          name              = var.backend_name
          image             = "${var.backend_image_repository}:${var.backend_image_tag}"
          image_pull_policy = var.backend_image_pull_policy

          port {
            name           = "http"
            container_port = var.backend_container_port
            protocol       = "TCP"
          }

          env {
            name  = "NODE_ENV"
            value = var.node_env
          }

          env {
            name  = "PORT"
            value = tostring(var.backend_container_port)
          }

          env {
            name  = "CORS_ORIGINS"
            value = var.cors_origins
          }

          env {
            name  = "SUPABASE_URL"
            value = var.supabase_url
          }

          env {
            name  = "SUPABASE_STORAGE_BUCKET"
            value = var.supabase_storage_bucket
          }

          env {
            name  = "OTEL_SDK_DISABLED"
            value = tostring(var.otel_disabled)
          }

          env {
            name  = "OTEL_SERVICE_NAME"
            value = var.backend_name
          }

          env_from {
            secret_ref {
              name = kubernetes_secret.backend.metadata[0].name
            }
          }

          volume_mount {
            name       = "logs-volume"
            mount_path = "/app/logs"
          }

          resources {
            requests = {
              cpu    = var.backend_cpu_request
              memory = var.backend_memory_request
            }

            limits = {
              cpu    = var.backend_cpu_limit
              memory = var.backend_memory_limit
            }
          }

          liveness_probe {
            http_get {
              path = var.backend_health_path
              port = var.backend_container_port
            }

            initial_delay_seconds = 30
            period_seconds        = 30
            timeout_seconds       = 5
            failure_threshold     = 3
          }

          readiness_probe {
            http_get {
              path = var.backend_health_path
              port = var.backend_container_port
            }

            initial_delay_seconds = 10
            period_seconds        = 10
            timeout_seconds       = 5
            failure_threshold     = 3
          }
        }

        volume {
          name = "logs-volume"
          empty_dir {}
        }
      }
    }
  }
}

resource "kubernetes_service" "backend" {
  metadata {
    name      = var.backend_name
    namespace = var.namespace
    labels    = local.backend_labels
  }

  spec {
    type     = var.backend_service_type
    selector = local.backend_labels

    port {
      name        = "http"
      port        = var.backend_service_port
      target_port = var.backend_container_port
      protocol    = "TCP"
    }
  }
}

resource "kubernetes_horizontal_pod_autoscaler_v2" "backend" {
  count = var.enable_hpa ? 1 : 0

  metadata {
    name      = "${var.backend_name}-hpa"
    namespace = var.namespace
    labels    = local.backend_labels
  }

  spec {
    min_replicas = var.hpa_min_replicas
    max_replicas = var.hpa_max_replicas

    scale_target_ref {
      api_version = "apps/v1"
      kind        = "Deployment"
      name        = kubernetes_deployment.backend.metadata[0].name
    }

    metric {
      type = "Resource"

      resource {
        name = "cpu"

        target {
          type                = "Utilization"
          average_utilization = var.hpa_target_cpu_utilization
        }
      }
    }
  }
}

resource "kubernetes_deployment" "frontend" {
  wait_for_rollout = false
  metadata {
    name      = var.frontend_name
    namespace = var.namespace
    labels    = local.frontend_labels
  }

  spec {
    replicas = var.frontend_replicas

    selector {
      match_labels = local.frontend_labels
    }

    template {
      metadata {
        labels = local.frontend_labels
      }

      spec {
        image_pull_secrets {
          name = kubernetes_secret.gitlab_frontend_registry.metadata[0].name
        }

        container {
          name              = var.frontend_name
          image             = "${var.frontend_image_repository}:${var.frontend_image_tag}"
          image_pull_policy = var.frontend_image_pull_policy

          port {
            name           = "http"
            container_port = var.frontend_container_port
            protocol       = "TCP"
          }

          env {
            name  = "VITE_API_URL"
            value = var.frontend_api_url
          }

          env {
            name  = "VITE_OTEL_DISABLED"
            value = tostring(var.otel_disabled)
          }

          env {
            name  = "VITE_OTEL_SERVICE_NAME"
            value = var.frontend_name
          }

          resources {
            requests = {
              cpu    = var.frontend_cpu_request
              memory = var.frontend_memory_request
            }

            limits = {
              cpu    = var.frontend_cpu_limit
              memory = var.frontend_memory_limit
            }
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "frontend" {
  metadata {
    name      = var.frontend_name
    namespace = var.namespace
    labels    = local.frontend_labels
  }

  spec {
    type     = var.frontend_service_type
    selector = local.frontend_labels

    port {
      name        = "http"
      port        = var.frontend_service_port
      target_port = var.frontend_container_port
      protocol    = "TCP"
    }
  }
}

resource "kubernetes_horizontal_pod_autoscaler_v2" "frontend" {
  count = var.enable_hpa ? 1 : 0

  metadata {
    name      = "${var.frontend_name}-hpa"
    namespace = var.namespace
    labels    = local.frontend_labels
  }

  spec {
    min_replicas = var.hpa_min_replicas
    max_replicas = var.hpa_max_replicas

    scale_target_ref {
      api_version = "apps/v1"
      kind        = "Deployment"
      name        = kubernetes_deployment.frontend.metadata[0].name
    }

    metric {
      type = "Resource"

      resource {
        name = "cpu"

        target {
          type                = "Utilization"
          average_utilization = var.hpa_target_cpu_utilization
        }
      }
    }
  }
}

resource "kubernetes_manifest" "grafana_datasources" {
  manifest = {
    apiVersion = "v1"
    kind       = "ConfigMap"

    metadata = {
      name      = "grafana-datasources"
      namespace = var.namespace
      labels    = local.grafana_labels
    }

    data = {
      "datasources.yaml" = trimspace(<<-YAML
        apiVersion: 1
        datasources:
          - name: Prometheus
            type: prometheus
            access: proxy
            url: http://prometheus:9090
            isDefault: true
            editable: false
          - name: Loki
            type: loki
            access: proxy
            url: http://loki:3100
            editable: false
          - name: Jaeger
            type: jaeger
            access: proxy
            url: http://jaeger:16686
            editable: false
      YAML
      )
    }
  }
}

resource "kubernetes_manifest" "grafana_dashboard_provider" {
  manifest = {
    apiVersion = "v1"
    kind       = "ConfigMap"

    metadata = {
      name      = "grafana-dashboard-provider"
      namespace = var.namespace
      labels    = local.grafana_labels
    }

    data = {
      "provider.yaml" = trimspace(<<-YAML
        apiVersion: 1
        providers:
          - name: NeighborBuy
            orgId: 1
            folder: NeighborBuy
            type: file
            disableDeletion: false
            editable: false
            options:
              path: /var/lib/grafana/dashboards/neighborbuy
      YAML
      )
    }
  }
}

resource "kubernetes_manifest" "grafana_dashboard" {
  manifest = {
    apiVersion = "v1"
    kind       = "ConfigMap"

    metadata = {
      name      = "grafana-dashboard-neighborbuy"
      namespace = var.namespace
      labels    = local.grafana_labels
    }

    data = {
      "neighborbuy-overview.json" = file("${path.module}/../k8s/observability/dashboards/neighborbuy-overview.json")
    }
  }
}

resource "kubernetes_manifest" "grafana" {
  manifest = {
    apiVersion = "apps/v1"
    kind       = "Deployment"

    metadata = {
      name      = "grafana"
      namespace = var.namespace
      labels    = local.grafana_labels
    }

    spec = {
      replicas = 1

      selector = {
        matchLabels = local.grafana_labels
      }

      template = {
        metadata = {
          labels = local.grafana_labels
        }

        spec = {
          securityContext = {
            runAsUser  = 472
            runAsGroup = 472
            fsGroup    = 472
          }

          containers = [
            {
              name  = "grafana"
              image = "grafana/grafana:11.3.0"

              env = [
                {
                  name  = "GF_SECURITY_ADMIN_USER"
                  value = "admin"
                },
                {
                  name  = "GF_SECURITY_ADMIN_PASSWORD"
                  value = "admin"
                },
                {
                  name  = "GF_USERS_ALLOW_SIGN_UP"
                  value = "false"
                },
                {
                  name  = "GF_AUTH_ANONYMOUS_ENABLED"
                  value = "true"
                },
                {
                  name  = "GF_AUTH_ANONYMOUS_ORG_ROLE"
                  value = "Viewer"
                },
                {
                  name  = "GF_AUTH_BASIC_ENABLED"
                  value = "false"
                },
                {
                  name  = "GF_SERVER_ROOT_URL"
                  value = var.grafana_root_url
                },
                {
                  name  = "GF_SECURITY_ALLOW_EMBEDDING"
                  value = "true"
                }
              ]

              ports = [
                {
                  containerPort = var.grafana_container_port
                  protocol      = "TCP"
                }
              ]

              volumeMounts = [
                {
                  name      = "datasources"
                  mountPath = "/etc/grafana/provisioning/datasources"
                },
                {
                  name      = "dashboards-provider"
                  mountPath = "/etc/grafana/provisioning/dashboards"
                },
                {
                  name      = "dashboards"
                  mountPath = "/var/lib/grafana/dashboards/neighborbuy"
                },
                {
                  name      = "storage"
                  mountPath = "/var/lib/grafana"
                }
              ]
            }
          ]

          volumes = [
            {
              name = "datasources"
              configMap = {
                name = "grafana-datasources"
              }
            },
            {
              name = "dashboards-provider"
              configMap = {
                name = "grafana-dashboard-provider"
              }
            },
            {
              name = "dashboards"
              configMap = {
                name = "grafana-dashboard-neighborbuy"
              }
            },
            {
              name     = "storage"
              emptyDir = {}
            }
          ]
        }
      }
    }
  }

  depends_on = [
    kubernetes_manifest.grafana_datasources,
    kubernetes_manifest.grafana_dashboard_provider,
    kubernetes_manifest.grafana_dashboard
  ]
}

resource "kubernetes_manifest" "grafana_service" {
  manifest = {
    apiVersion = "v1"
    kind       = "Service"

    metadata = {
      name      = "grafana"
      namespace = var.namespace
      labels    = local.grafana_labels
    }

    spec = {
      type     = var.grafana_service_type
      selector = local.grafana_labels

      ports = [
        {
          name       = "http"
          port       = var.grafana_service_port
          targetPort = var.grafana_container_port
          protocol   = "TCP"
        }
      ]
    }
  }

  depends_on = [kubernetes_manifest.grafana]
}

resource "kubernetes_manifest" "grafana_ingressroute" {
  manifest = {
    apiVersion = "traefik.io/v1alpha1"
    kind       = "IngressRoute"

    metadata = {
      name      = "grafana-ingress"
      namespace = var.namespace
    }

    spec = {
      entryPoints = ["web"]

      routes = [
        {
          match = "Host(`${var.grafana_hostname}`)"
          kind  = "Rule"

          services = [
            {
              name = "grafana"
              port = var.grafana_service_port
            }
          ]
        }
      ]
    }
  }

  depends_on = [kubernetes_manifest.grafana_service]
}
