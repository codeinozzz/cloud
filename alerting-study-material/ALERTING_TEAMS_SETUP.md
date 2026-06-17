# Configuración de Teams

Este documento explica cómo se conecta Alertmanager con Microsoft Teams para el apartado de alertas.

## Flujo

```text
Prometheus -> Alertmanager -> teams-alert-adapter -> Power Automate -> Microsoft Teams
```

Alertmanager no envía el mensaje directamente a Teams. Primero lo envía a `teams-alert-adapter`, que transforma la alerta en un JSON compatible con Power Automate y con una Adaptive Card en `attachments`.

## Secret del Webhook

El webhook real de Power Automate se guarda como Secret de Kubernetes:

```bash
microk8s kubectl create secret generic teams-webhook \
  --from-literal=TEAMS_INCOMING_WEBHOOK_URL='https://your-teams-webhook-url'
```

También se puede usar el template local:

```bash
cp infrastructure/k8s/observability/alerting/teams-webhook-secret.template.yaml \
  infrastructure/k8s/observability/alerting/teams-webhook-secret.yaml
```

Luego reemplazar el placeholder y aplicar:

```bash
microk8s kubectl apply -f infrastructure/k8s/observability/alerting/teams-webhook-secret.yaml
```

El archivo real `teams-webhook-secret.yaml` no debe subirse al repositorio.

## Alertmanager

Alertmanager usa el receiver `teams`:

```yaml
receivers:
  - name: teams
    webhook_configs:
      - url: http://teams-alert-adapter:8080/alertmanager
        send_resolved: true
```

## Adapter

`teams-alert-adapter` lee el Secret `teams-webhook` y envía a Power Automate un payload con estos campos principales:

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

El campo `attachments` contiene la Adaptive Card que Teams publica en el canal o chat configurado.

## Verificación

Revisar los componentes:

```bash
microk8s kubectl get pods
microk8s kubectl get svc
```

Componentes esperados para alertas:

```text
prometheus
alertmanager
teams-alert-adapter
otel-collector
```

URLs locales:

```text
Prometheus alerts: http://localhost:30083/alerts
Alertmanager: http://localhost:30084
```
