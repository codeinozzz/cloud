# Configuración de Alertas

Este documento describe lo configurado para el apartado de alertas del stack de observabilidad de NeighborBuy.

## Objetivo

Para este punto se configuró una capa básica de alertas que permite:

* Definir reglas de alerta simples.
* Detectar errores HTTP 5xx y problemas de disponibilidad.
* Enviar notificaciones a Microsoft Teams mediante Power Automate.

## Flujo

Para este apartado se implementó el siguiente flujo:

```text
Prometheus -> Alertmanager -> teams-alert-adapter -> Power Automate -> Microsoft Teams
```

Prometheus se encarga de evaluar las reglas.  
Alertmanager recibe las alertas activas y decide cuándo notificarlas.  
`teams-alert-adapter` adapta el mensaje para que Power Automate pueda publicarlo correctamente en Teams.

## Reglas Configuradas

Para este punto se definieron reglas en:

```text
k8s/observability/prometheus-config.yaml
```

### BackendHighHttp5xxRate

Esta regla se configuró para detectar errores HTTP 5xx del backend.

```yaml
expr: sum(rate(http_server_requests_total{status=~"5.."}[2m])) > 0
for: 1m
```

Si el backend genera respuestas 5xx durante 1 minuto, Prometheus activa la alerta.

### BackendTelemetryDown

Esta regla se configuró para validar disponibilidad del OpenTelemetry Collector.

```yaml
expr: up{job="otel-collector"} == 0
for: 1m
```

Si Prometheus no puede recolectar métricas del collector durante 1 minuto, la alerta se activa.

## Frecuencia

Para este apartado, Prometheus recolecta métricas cada:

```text
15 segundos
```

Prometheus evalúa las reglas aproximadamente cada:

```text
1 minuto
```

Alertmanager usa:

```yaml
group_wait: 10s
group_interval: 1m
repeat_interval: 30m
```

Esto significa que la primera notificación se envía después de unos segundos. Si la alerta continúa activa, se vuelve a notificar cada 30 minutos.

## Notificación a Teams

Para este punto se configuró un mecanismo de notificación hacia Microsoft Teams usando Power Automate.

El mensaje enviado incluye:

```text
title
text
summary
description
status
severity
service
attachments
```

El campo `attachments` contiene una Adaptive Card para que Teams publique la alerta en formato de tarjeta.

## Prueba de Demo

Para demostrar este punto, se puede disparar la alerta de disponibilidad con:

```bash
microk8s kubectl scale deployment otel-collector --replicas=0
```

Después de esperar 1 o 2 minutos, revisar:

```text
Prometheus: http://localhost:30083/alerts
Alertmanager: http://localhost:30084
Teams: canal o chat configurado en Power Automate
```

Al terminar la prueba, restaurar el collector:

```bash
microk8s kubectl scale deployment otel-collector --replicas=1
```

## evidencias



* Prometheus mostrando las reglas de alerta.
![alt text](image.png)
* Prometheus con una alerta en estado `firing`.
![alt text](image-1.png)
* Alertmanager mostrando la alerta activa.
![alt text](image-2.png)
* Historial de Power Automate con ejecución exitosa.
![alt text](image-3.png)
* Mensaje recibido en Microsoft Teams.
![alt text](image-4.png)
![alt text](image-5.png)
* Pods de Kubernetes ejecutándose: `prometheus`, `alertmanager`, `otel-collector`, `teams-alert-adapter`.
![alt text](image-6.png)
## Nota

El webhook real de Teams se guarda como Secret de Kubernetes:

```text
teams-webhook
```


