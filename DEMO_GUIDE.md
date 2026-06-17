# NeighborBuy Demo Guide

## Objetivo de la demo

Demostrar el flujo DevOps de NeighborBuy:

- Pipeline CI/CD ejecutado correctamente.
- Despliegue reproducible con Terraform sobre Kubernetes.
- Servicios activos en el namespace `neighborbuy`.
- Ingress configurado para frontend y backend.
- Observabilidad disponible en entorno local.
- Diagnostico tecnico del problema actual de HTTPS/TLS.

## Mensaje inicial

> En esta demo voy a mostrar el flujo de despliegue de NeighborBuy. El pipeline despliega frontend, backend y MongoDB en Kubernetes usando Terraform. Los recursos estan activos en el namespace `neighborbuy`. Actualmente hay un problema en la exposicion publica por HTTPS: Cloudflare fuerza HTTPS, pero el Ingress esta configurado solo para HTTP y no tiene TLS. Voy a mostrar la evidencia tecnica y el plan de remediacion.

## 1. Mostrar pipeline CI/CD

### Pantalla

GitLab:

```text
Infrastructure > Build > Pipelines
```

Abrir el pipeline exitoso de `main` y entrar al job:

```text
terraform-apply
```

### Que mostrar

En el log del job, buscar:

```text
Apply complete!
Job succeeded
```

Tambien mostrar los outputs:

```text
backend_deployment_name = "neighborbuy-backend"
backend_service_name = "neighborbuy-backend"
frontend_deployment_name = "neighborbuy-frontend"
frontend_service_name = "neighborbuy-frontend"
namespace = "neighborbuy"
```

### Guion

> Este job es el paso de entrega continua. Terraform inicializa el estado remoto en GitLab, calcula el plan y aplica los cambios sobre Kubernetes. El resultado confirma que el despliegue fue exitoso y que los recursos quedaron en el namespace `neighborbuy`.

## 2. Mostrar despliegue en Kubernetes

### Pantalla

GitLab:

```text
Infrastructure > Build > Pipelines > rama chore/k8s-diagnostics > k8s-check
```

O usar el log ya generado del job `k8s-check`.

### Que mostrar

Pods:

```text
mongodb                                1/1 Running
neighborbuy-backend                    1/1 Running
neighborbuy-frontend                   1/1 Running
```

Deployments:

```text
neighborbuy-backend                    1/1
neighborbuy-frontend                   1/1
mongodb                                1/1
```

Services:

```text
neighborbuy-backend                    ClusterIP   3000/TCP
neighborbuy-frontend                   ClusterIP   80/TCP
mongodb                                ClusterIP   27017/TCP
```

Ingress:

```text
neighborbuy-frontend   public   neighborbuy.cssa366.jala.university       80
neighborbuy-backend    public   api-neighborbuy.cssa366.jala.university   80
```

### Guion

> Aqui se valida que el despliegue no esta solamente declarado en Terraform, sino aplicado en el cluster. Los pods estan `Running`, los deployments estan disponibles y los servicios existen como `ClusterIP`. La exposicion externa se hace mediante Ingress con la clase `public`.

## 3. Mostrar los endpoints documentados

### Endpoints

Segun la evidencia del laboratorio:

```text
Frontend: http://neighborbuy.cssa366.jala.university
Backend:  http://api-neighborbuy.cssa366.jala.university
```

### Guion

> Estos son los endpoints documentados para la ejecucion de la aplicacion. El Ingress del cluster tambien confirma esos mismos hosts.

## 4. Mostrar el problema de acceso publico

### Comando

Ejecutar en terminal:

```bash
curl -I http://neighborbuy.cssa366.jala.university
```

### Resultado esperado

```text
HTTP/1.1 301 Moved Permanently
Location: https://neighborbuy.cssa366.jala.university/
Server: cloudflare
```

### Que significa

Cloudflare esta redirigiendo HTTP hacia HTTPS.

Ahora mostrar el Ingress en el log de `k8s-check`:

```yaml
spec:
  ingressClassName: public
  rules:
  - host: neighborbuy.cssa366.jala.university
```

Y senalar que no existe:

```yaml
tls:
```

### Guion

> El dominio publico no falla porque los pods esten caidos. Los pods estan `Running`. El problema esta en la capa de exposicion publica. Cloudflare fuerza HTTPS, pero el Ingress no tiene configuracion TLS. Por eso el navegador muestra error de SSL/TLS.

## 5. Mostrar permisos y causa raiz

### Evidencia del job `k8s-check`

Permisos no disponibles:

```text
create customresourcedefinitions: no
create clusterroles: no
create clusterrolebindings: no
```

Permisos disponibles:

```text
create secrets -n neighborbuy: yes
patch ingress -n neighborbuy: yes
update ingress -n neighborbuy: yes
```

### Guion

> El cluster no tiene `cert-manager` instalado y el usuario del pipeline no tiene permisos para instalarlo, porque cert-manager requiere CRDs y roles de cluster. Sin embargo, si se consigue un certificado valido, si tenemos permisos para crear un secret TLS y parchear el Ingress dentro del namespace `neighborbuy`.

## 6. Plan de remediacion

### Opcion recomendada a largo plazo

Un administrador del cluster instala cert-manager y configura un issuer:

```text
cert-manager + ClusterIssuer + TLS en Ingress
```

Ventaja:

- Renovacion automatica de certificados.
- Configuracion mantenible.
- Menos trabajo manual.

### Opcion viable con permisos actuales

Crear TLS manual:

```text
1. Conseguir certificado valido para:
   - neighborbuy.cssa366.jala.university
   - api-neighborbuy.cssa366.jala.university

2. Crear secret TLS en namespace neighborbuy.

3. Parchear el Ingress para agregar spec.tls.
```

Comando de ejemplo:

```bash
kubectl create secret tls neighborbuy-frontend-tls \
  -n neighborbuy \
  --cert=fullchain.pem \
  --key=privkey.pem
```

Patch de ejemplo:

```bash
kubectl patch ingress neighborbuy-frontend -n neighborbuy --type merge -p '{
  "spec": {
    "tls": [
      {
        "hosts": ["neighborbuy.cssa366.jala.university"],
        "secretName": "neighborbuy-frontend-tls"
      }
    ]
  }
}'
```

### Guion

> La solucion tecnica esta identificada. Para resolverlo de forma limpia se debe habilitar TLS en el Ingress. Si el equipo de plataforma instala cert-manager, la renovacion queda automatizada. Si no, podemos aplicar TLS manual porque el pipeline tiene permisos para crear secrets y parchear Ingress.

## 7. Fallback para mostrar la app funcionando

Si el dominio publico sigue fallando durante la demo, mostrar la app localmente.

### Comandos

Desde el root del proyecto:

```bash
cd /home/jalasop/Documentos/semester_6/Cloud/capstone
./setup.sh
```

Abrir:

```text
http://localhost:8081
```

Backend:

```bash
curl http://localhost:3000/health
```

API Docs:

```text
http://localhost:3000/api-docs
```

### Guion

> Como fallback, muestro la aplicacion funcionando localmente con Docker Compose. Esto no reemplaza el despliegue Kubernetes, pero permite validar la funcionalidad de la aplicacion mientras el problema de TLS del dominio publico se remedia.

## 8. Observabilidad

### Local

Grafana local:

```text
http://127.0.0.1:30084
```

Prometheus local:

```text
http://127.0.0.1:30083
```

Jaeger local:

```text
http://127.0.0.1:30082
```

### Guion

> Para observabilidad, muestro el stack local con Grafana, Prometheus y Jaeger. Este dashboard valida la integracion de observabilidad implementada. En el cluster compartido falta confirmar o exponer el Ingress de Grafana para ver metricas del despliegue remoto.

## 9. Buenas practicas de seguridad

Mencionar:

- Servicios internos como `ClusterIP`.
- Exposicion publica controlada por Ingress.
- Secrets de Kubernetes para credenciales.
- Credenciales de registry en secrets.
- Variables sensibles fuera del repositorio.
- No se versionan archivos `.env`.
- TLS identificado como deuda tecnica critica.

### Guion

> La aplicacion no expone directamente los servicios como LoadBalancer. Usa servicios internos y un Ingress como punto de entrada. Las credenciales se manejan como secrets y no se suben al repositorio. El punto pendiente es completar TLS para cerrar correctamente la exposicion publica.

## 10. Cierre

### Guion final

> En resumen, el pipeline CI/CD se ejecuta correctamente y el despliegue en Kubernetes esta activo. Backend, frontend y MongoDB estan corriendo. El Ingress existe y apunta a los dominios documentados. La falla actual no esta en el despliegue de la aplicacion, sino en la capa de HTTPS: Cloudflare fuerza HTTPS y el Ingress no tiene TLS. La remediacion es agregar TLS con cert-manager o con un secret TLS manual.

## Checklist para practicar

- [ ] Abrir pipeline `terraform-apply` exitoso.
- [ ] Mostrar `Apply complete`.
- [ ] Mostrar outputs de Terraform.
- [ ] Abrir job `k8s-check`.
- [ ] Mostrar pods `Running`.
- [ ] Mostrar services `ClusterIP`.
- [ ] Mostrar Ingress con hosts.
- [ ] Ejecutar `curl -I http://neighborbuy.cssa366.jala.university`.
- [ ] Explicar `301 -> https` desde Cloudflare.
- [ ] Mostrar que el Ingress no tiene `tls`.
- [ ] Mostrar plan de remediacion.
- [ ] Abrir app local como fallback.
- [ ] Abrir Grafana local.

