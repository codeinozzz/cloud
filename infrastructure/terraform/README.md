# Terraform Kubernetes Deployment

This Terraform project deploys NeighborBuy into the existing `neighborbuy` namespace of the shared Kubernetes cluster.

The configuration intentionally does not create namespaces or cluster-scoped resources. It manages only namespace-scoped application resources:

* Backend Secret, registry Secret, Deployment, and Service
* Frontend registry Secret, Deployment, and Service
* MongoDB Secret, Deployment, and Service
* Grafana ConfigMaps, Deployment, Service, and Traefik IngressRoute
* Optional backend and frontend Horizontal Pod Autoscalers

Grafana is exposed at:

* `http://grafana-neighborbuy.cssa366.jala.university`

## State backend

Terraform uses GitLab Managed Terraform State through the `http` backend. CI configures the backend during `terraform init` with:

* `TF_ADDRESS`
* `TF_USERNAME`
* `TF_PASSWORD`

Do not rely on `terraform.tfstate` files in CI. State must persist in GitLab so later pipeline jobs can update the same Kubernetes objects instead of trying to recreate existing Secrets, Services, and Deployments.

## Per-user configuration

For local plans, create a local variables file:

```bash
cd infrastructure/terraform
cp terraform.tfvars.template terraform.tfvars
```

Then replace every placeholder that looks like `<...>`.

`terraform.tfvars` remains ignored by Git because it may contain credentials. Prefer masked GitLab CI/CD variables named `TF_VAR_<variable_name>` in CI.

## HPA

HPA creation is disabled by default:

```hcl
enable_hpa = false
```

Only set `enable_hpa = true` when the Kubernetes service account has permission to create `horizontalpodautoscalers.autoscaling` in the `neighborbuy` namespace.
