# Kubernetes Local Deployment

This folder contains the portable manifests required to run the Frontend, Backend, MongoDB, and the observability stack in a local Kubernetes cluster.

## Versioned Files

You will find the following files included in version control:

* `kustomization.yaml`: entry point used to apply the entire infrastructure with Kustomize.
* `backend/*-deployment.yaml` and `frontend/*-deployment.yaml`: generic workload definitions.
* `backend/*-service.yaml` and `frontend/*-service.yaml`: local NodePort services.
* `backend/*.template.yaml`: templates you can use to create your own local configuration files.
* `observability/*`: Prometheus, Grafana, Loki, Promtail, Jaeger, and OpenTelemetry Collector resources.
* `observability/dashboards/neighborbuy-overview.json`: standalone dashboard export for sharing or reimporting in Grafana.

## Local Files Ignored by Git

Before deploying the infrastructure, you need to create the following files inside `infrastructure/k8s/backend/`:

* `env-configmap.yaml`
* `app-secret.yaml`
* `mongo-secret.yaml`

These files are ignored by Git because they contain credentials and machine-specific configuration values.

## First Deployment

If you are using MicroK8s, run all Kubernetes commands with microk8s kubectl instead of kubectl.

From the root of the repository, run the following commands to create your local configuration files from the templates:

```bash
cp infrastructure/k8s/backend/env-configmap.template.yaml infrastructure/k8s/backend/env-configmap.yaml
cp infrastructure/k8s/backend/app-secret.template.yaml infrastructure/k8s/backend/app-secret.yaml
cp infrastructure/k8s/backend/mongo-secret.template.yaml infrastructure/k8s/backend/mongo-secret.yaml
```

After copying the files, open each one and replace every placeholder that looks like `<...>` with your own local values.

Once the configuration is ready, apply the infrastructure with:

```bash
microk8s kubectl apply -k infrastructure/k8s
```

To verify that everything is running correctly, check the pods and services:

```bash
microk8s kubectl get pods
microk8s kubectl get svc
```

If the deployment succeeds, the following local endpoints should be available:

* Frontend: `http://localhost:30080`
* Backend health check: `http://localhost:30000/health`
* Backend API: `http://localhost:30000/api`
* Grafana: `http://localhost:30084`
* OTLP HTTP collector: `http://localhost:30081/v1/traces`
* Jaeger UI: `http://localhost:30082`
* Prometheus UI: `http://localhost:30083`
* Grafana dashboard JSON: `infrastructure/k8s/observability/dashboards/neighborbuy-overview.json`

Grafana is provisioned with three datasources:

* `Prometheus` for metrics
* `Loki` for logs
* `Jaeger` for distributed traces

The default dashboard is `NeighborBuy - Operations Overview`, and it includes:

* Endpoint health checks for frontend and backend
* Latency panels for the main services
* Collector runtime metrics
* Logs from frontend and backend pods
* A trace access panel linked to Jaeger
* HTTP 4xx/5xx trends from service logs
* CPU and memory by pod
* Pod restart counts

## Cleanup

To remove all deployed resources, run:

```bash
microk8s kubectl delete -k infrastructure/k8s
```
