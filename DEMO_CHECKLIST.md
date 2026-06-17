# Demo tecnica NeighborBuy

## 1. Objetivo de la demo

Demostrar en vivo que NeighborBuy cumple con:

- Pipeline CI/CD ejecutandose sin errores.
- Despliegue reproducible y automatizado.
- Servicios activos y accesibles.
- Observabilidad con dashboards, metricas, logs y trazas.
- Buenas practicas de seguridad.
- Funcionalidad adicional creativa para complementar la demo.

## 2. URLs principales

Aplicacion:

```txt
Frontend:
http://neighborbuy.cssa366.jala.university

Backend API:
http://api-neighborbuy.cssa366.jala.university

Backend health:
http://api-neighborbuy.cssa366.jala.university/health
```

Si el DNS no resuelve, validar que `/etc/hosts` tenga:

```txt
200.106.245.198 neighborbuy.cssa366.jala.university
200.106.245.198 api-neighborbuy.cssa366.jala.university
```

Dashboards esperados si existen IngressRoute en el cluster compartido:

```txt
Grafana:
http://grafana-neighborbuy.cssa366.jala.university

Prometheus:
http://prometheus-neighborbuy.cssa366.jala.university

Jaeger:
http://jaeger-neighborbuy.cssa366.jala.university
```

Nota: `http://localhost:30084`, `http://localhost:30083` y `http://localhost:30082` son utiles para validar el cluster local, pero no prueban el acceso publico del cluster compartido.

## 3. Preparacion antes de la demo

En tu maquina local:

```bash
cd /home/jalasop/Documentos/semester_6/Cloud/capstone
```

Verificar que los tres repos esten limpios y en `main`:

```bash
cd frontend
git status --short --branch

cd ../backend
git status --short --branch

cd ../infrastructure
git status --short --branch
```

Debe verse algo similar a:

```txt
## main...origin/main
```

sin archivos modificados ni sin trackear.

## 4. Que mostrar en GitLab

Abrir los tres proyectos:

```txt
frontend:
git@gitlab.com:jala-university1/cohort-2/ES.CSSA-366.GA.T1.26.M3/SB/x-force/frontend.git

backend:
git@gitlab.com:jala-university1/cohort-2/ES.CSSA-366.GA.T1.26.M3/SB/x-force/backend.git

infrastructure:
git@gitlab.com:jala-university1/cohort-2/ES.CSSA-366.GA.T1.26.M3/SB/x-force/infrastructure.git
```

En GitLab mostrar:

- `Build > Pipelines` en `frontend`.
- `Build > Pipelines` en `backend`.
- `Build > Pipelines` en `infrastructure`.
- Los jobs verdes de lint, build/plan, test, publish y deploy.
- El job que publica imagen Docker al Container Registry.
- El job que dispara el pipeline de `infrastructure`.
- En `infrastructure`, mostrar `terraform-validate`, `terraform-plan` y `terraform-apply`.
- En `Operate > Kubernetes clusters`, mostrar el agente `platform-agent`.

El agente esperado es:

```txt
jala-university1/cohort-2/ES.CSSA-366.GA.T1.26.M3/platform-k8s-agent:platform-agent
```

Explicacion corta para la demo:

```txt
El pipeline de frontend/backend construye, prueba y publica la imagen Docker.
Luego dispara el pipeline de infrastructure, que usa Terraform y el GitLab Kubernetes Agent para aplicar los cambios en el namespace neighborbuy del cluster compartido.
```

## 5. Como ejecutar el pipeline en vivo

Opcion recomendada: commit vacio en frontend.

Esto demuestra el flujo completo desde push hasta despliegue sin tocar codigo funcional.

```bash
cd /home/jalasop/Documentos/semester_6/Cloud/capstone/frontend
git status
git commit --allow-empty -m "demo: trigger ci cd"
git push origin main
```

Luego en GitLab:

1. Entrar al proyecto `frontend`.
2. Ir a `Build > Pipelines`.
3. Abrir el pipeline nuevo.
4. Mostrar stages:
   - `lint`
   - `plan`
   - `test`
   - `publish`
   - `deploy`
5. Abrir el job `docker-publish` y mostrar que se construye y publica la imagen.
6. Abrir el job `trigger-infra-deploy` y mostrar que dispara el pipeline de `infrastructure`.
7. Ir al proyecto `infrastructure`.
8. Abrir el pipeline disparado.
9. Ejecutar manualmente `terraform-apply` si aparece como manual.

Opcion alternativa: reintentar pipeline desde GitLab.

Usar esto solo si no quieren hacer push durante la demo:

1. Ir a `Build > Pipelines`.
2. Abrir el ultimo pipeline exitoso.
3. Usar `Retry` en los jobs necesarios o ejecutar un nuevo pipeline desde `Run pipeline`.
4. Seleccionar rama `main`.

Para una demo evaluable, el commit vacio es mejor porque evidencia el flujo desde push de codigo.


## backend

  También sí:

  cd /home/jalasop/Documentos/semester_6/Cloud/capstone/backend
  git checkout main
  git pull origin main
  git commit --allow-empty -m "demo: trigger backend pipeline"
  git push origin main

### Comandos utiles para la demo

Crear una rama de cambio si hacen otra prueba:

```bash
cd /home/jalasop/Documentos/semester_6/Cloud/capstone/infrastructure
git switch -c feature/prueba-grafana
```

Ver el estado antes de subir:

```bash
git status --short --branch
git diff --stat
```

Subir cambios:

```bash
git add terraform/main.tf terraform/variables.tf terraform/outputs.tf terraform/terraform.tfvars.template terraform/README.md
git commit -m "feat: deploy grafana from terraform"
git push origin HEAD
```

MR desde GitLab:

```txt
infrastructure -> merge request -> main
```

Aplicar manualmente desde GitLab cuando el MR ya pasó:

```txt
Build > Pipelines > main > terraform-apply > Play
```

Verificar que Grafana responda:

```bash
curl -I http://grafana-neighborbuy.cssa366.jala.university
curl http://grafana-neighborbuy.cssa366.jala.university/api/health
```

Verificar que los servicios estén activos:

```bash
kubectl get pods -n neighborbuy
kubectl get svc -n neighborbuy
kubectl get ingressroute -n neighborbuy
```

Si algo falla y quieren revertir solo infraestructura:

```bash
cd /home/jalasop/Documentos/semester_6/Cloud/capstone/infrastructure
git revert <commit_id>
git push origin HEAD
```

Si ya está en GitLab y solo quieren volver al estado anterior del cluster, repetir el pipeline con el cambio revertido y ejecutar `terraform-apply` otra vez.

## 6. Verificar que la app funciona

En navegador:

```txt
http://neighborbuy.cssa366.jala.university
```

En terminal:

```bash
curl -I http://neighborbuy.cssa366.jala.university
curl http://api-neighborbuy.cssa366.jala.university/health
```

Salida esperada del backend:

```json
{
  "status": "OK",
  "environment": "production",
  "service": "neighbor-service",
  "supabase": "connected",
  "mongodb": "connected",
  "ably": "configured"
}
```

Explicacion corta:

```txt
El frontend responde por HTTP y el backend confirma conexion con servicios externos y base de datos desde el endpoint /health.
```

## 7. Verificar Kubernetes desde GitLab

En GitLab:

1. Entrar al grupo/proyecto donde esta el agente.
2. Ir a `Operate > Kubernetes clusters`.
3. Abrir `platform-agent`.
4. Confirmar que el agente esta conectado.
5. Mostrar que el contexto usado por CI/CD apunta al agente:

```yaml
KUBE_CONFIG_PATHS: $KUBECONFIG
KUBE_CTX: jala-university1/cohort-2/ES.CSSA-366.GA.T1.26.M3/platform-k8s-agent:platform-agent
```

Explicacion corta:

```txt
No usamos credenciales locales del cluster en el pipeline. GitLab se conecta al cluster mediante el Kubernetes Agent compartido y Terraform usa el provider kubernetes para aplicar recursos en el namespace neighborbuy.
```

## 8. Validacion del cluster compartido por SSH

Esta parte la ejecuta el companero que tiene acceso SSH.

Conexion:

```bash
ssh -p 3000 xforce@200.106.245.198
```

Dentro del servidor usar `kubectl`, no `microk8s kubectl`:

```bash
kubectl config current-context
kubectl get pods -n neighborbuy
kubectl get svc -n neighborbuy
kubectl get deploy -n neighborbuy
kubectl get ingressroute -n neighborbuy
```

Validar frontend/backend:

```bash
kubectl get pods -n neighborbuy | grep -E "frontend|backend|mongodb"
kubectl get svc -n neighborbuy | grep -E "frontend|backend|mongodb"
```

Validar observabilidad:

```bash
kubectl get pods -n neighborbuy | grep -E "grafana|prometheus|loki|jaeger|otel|promtail"
kubectl get svc -n neighborbuy | grep -E "grafana|prometheus|loki|jaeger|otel"
kubectl get ingressroute -n neighborbuy | grep -E "grafana|prometheus|jaeger|neighborbuy"
```

Si no aparecen IngressRoute para Grafana, Prometheus o Jaeger, entonces esos dashboards no van a cargar por dominio publico aunque los pods esten vivos.

## 9. IngressRoute esperado para dashboards

Si falta acceso publico para Grafana, Prometheus o Jaeger, crear rutas similares a estas en el namespace `neighborbuy`.

Grafana:

```yaml
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grafana-ingress
  namespace: neighborbuy
spec:
  entryPoints:
    - web
  routes:
    - match: Host(`grafana-neighborbuy.cssa366.jala.university`)
      kind: Rule
      services:
        - name: grafana
          port: 3000
```

Prometheus:

```yaml
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: prometheus-ingress
  namespace: neighborbuy
spec:
  entryPoints:
    - web
  routes:
    - match: Host(`prometheus-neighborbuy.cssa366.jala.university`)
      kind: Rule
      services:
        - name: prometheus
          port: 9090
```

Jaeger:

```yaml
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: jaeger-ingress
  namespace: neighborbuy
spec:
  entryPoints:
    - web
  routes:
    - match: Host(`jaeger-neighborbuy.cssa366.jala.university`)
      kind: Rule
      services:
        - name: jaeger
          port: 16686
```

Tambien agregar en `/etc/hosts`:

```txt
200.106.245.198 grafana-neighborbuy.cssa366.jala.university
200.106.245.198 prometheus-neighborbuy.cssa366.jala.university
200.106.245.198 jaeger-neighborbuy.cssa366.jala.university
```

## 10. Que mostrar en Grafana

Abrir Grafana y mostrar:

- Dashboard `NeighborBuy - Operations Overview`, si esta provisionado.
- Datasource `Prometheus`.
- Datasource `Loki`.
- Datasource `Jaeger`.
- Panel de disponibilidad de frontend/backend.
- Panel de logs de frontend/backend.
- Panel de metricas de pods.
- Panel de errores HTTP 4xx/5xx, si existe.

Si no carga por dominio publico, explicar:

```txt
Grafana esta desplegado, pero falta IngressRoute publico para ese servicio. El acceso local por NodePort no equivale al acceso publico del cluster compartido. Para la demo final debe existir una ruta Traefik en namespace neighborbuy.
```

## 11. Que mostrar en Prometheus

Abrir Prometheus y ejecutar queries:

```promql
up
```

```promql
probe_success
```

```promql
rate(http_server_duration_milliseconds_count[5m])
```

Si alguna query no devuelve datos, mostrar `Status > Targets` para validar que targets estan activos.

## 12. Que mostrar en Jaeger

Abrir Jaeger:

1. Entrar a Search.
2. Seleccionar servicio `neighborbuy-backend` o el servicio disponible.
3. Buscar trazas recientes.
4. Abrir una traza y mostrar spans.

Si no aparecen trazas:

```txt
La UI esta disponible, pero se debe generar trafico en la aplicacion y confirmar que OpenTelemetry esta habilitado en el despliegue del cluster compartido.
```

## 13. Logs

Primera opcion: Grafana con Loki.

Mostrar logs desde Explore:

1. Ir a Grafana.
2. Entrar a `Explore`.
3. Seleccionar datasource `Loki`.
4. Consultar labels disponibles.
5. Filtrar por pods de frontend/backend.

Segunda opcion: kubectl desde SSH.

```bash
kubectl logs -n neighborbuy deploy/neighborbuy-backend --tail=50
kubectl logs -n neighborbuy deploy/neighborbuy-frontend --tail=50
```

El nombre exacto del deployment se confirma con:

```bash
kubectl get deploy -n neighborbuy
```

## 14. Buenas practicas de seguridad para evidenciar

Mostrar en GitLab o en codigo:

- Variables sensibles en GitLab CI/CD variables, no hardcodeadas.
- Kubernetes Secrets para credenciales.
- Namespace dedicado `neighborbuy`.
- No se crean namespaces desde manifests, porque el cluster compartido no da permisos cluster-admin.
- Liveness/readiness probes en backend.
- Requests/limits de CPU y memoria.
- Imagenes publicadas en GitLab Container Registry.
- CORS configurado para dominios permitidos.
- Terraform state remoto en GitLab.

Archivos utiles para capturas:

```txt
infrastructure/terraform/main.tf
infrastructure/terraform/variables.tf
frontend/.gitlab-ci.yml
backend/.gitlab-ci.yml
infrastructure/.gitlab-ci.yml
```

## 15. Creatividad para complementar la demo

Opcion frontend:

```txt
Mostrar una funcionalidad visual estacional como "Rebajas de Verano" en la UI.
```

Como demostrarlo:

1. Hacer un cambio pequeno en frontend.
2. Commit y push a `main`.
3. Ver pipeline.
4. Confirmar despliegue.
5. Recargar frontend y mostrar el cambio.

Opcion backend:

```txt
Simular trafico o carga y mostrar metricas/logs cambiando en Grafana/Prometheus.
```

Comando simple para generar trafico:

```bash
for i in $(seq 1 50); do curl -s http://api-neighborbuy.cssa366.jala.university/health > /dev/null; done
```

Luego mostrar en Grafana/Prometheus que hubo actividad.

## 16. Orden recomendado de la presentacion

1. Mostrar repos limpios en `main`.
2. Mostrar GitLab CI/CD del proyecto.
3. Hacer commit vacio en `frontend`.
4. Mostrar pipeline ejecutandose.
5. Mostrar publicacion de imagen Docker.
6. Mostrar pipeline de `infrastructure`.
7. Mostrar `terraform-plan` y `terraform-apply`.
8. Mostrar GitLab `Operate > Kubernetes clusters > platform-agent`.
9. Mostrar aplicacion frontend funcionando.
10. Mostrar backend `/health`.
11. Mostrar pods, services e ingress del namespace `neighborbuy`.
12. Mostrar Grafana.
13. Mostrar Prometheus.
14. Mostrar Jaeger.
15. Mostrar logs.
16. Cerrar con seguridad y reproducibilidad.

## 17. Checklist de evidencias para PDF

Capturas recomendadas:

- Pipeline frontend exitoso.
- Pipeline backend exitoso.
- Pipeline infrastructure exitoso.
- Job `docker-publish`.
- Job `trigger-infra-deploy`.
- Job `terraform-plan`.
- Job `terraform-apply`.
- GitLab `Operate > Kubernetes clusters` con `platform-agent`.
- `kubectl get pods -n neighborbuy`.
- `kubectl get svc -n neighborbuy`.
- `kubectl get ingressroute -n neighborbuy`.
- Frontend abierto en navegador.
- Backend `/health` con respuesta OK.
- Grafana dashboard.
- Prometheus targets o query `up`.
- Jaeger con servicios/trazas.
- Loki/Grafana Explore mostrando logs.
- Extracto de manifests con probes, resources y secrets.

## 18. Frase corta para explicar arquitectura

```txt
NeighborBuy usa GitLab CI/CD para validar, construir y publicar imagenes. El despliegue se automatiza desde el repositorio de infrastructure con Terraform, usando el Kubernetes Agent compartido de GitLab para aplicar recursos en el namespace neighborbuy. La aplicacion se expone por Traefik mediante IngressRoute y la observabilidad se apoya en Grafana, Prometheus, Loki y Jaeger.
```
