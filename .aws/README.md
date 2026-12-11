# Kubernetes workload monitoring on Amazon EKS

The [API availability rule](eks-deployment-alert.yaml) watches the Kubernetes Deployment named `api` in the `launchbase` namespace. It fires when available replicas stay below desired replicas for ten minutes. Brief rollout gaps can recover during that window. Scaling intentionally to zero leaves the rule quiet.

## Prerequisites

Use an EKS cluster with kube-state-metrics scraped by Prometheus and the Prometheus Operator's `PrometheusRule` CRD installed. Adjust the example Deployment and namespace selectors to the actual workload. Put the rule in a namespace watched by your Prometheus instance and add any metadata labels required by its rule selector. In a multi-cluster metrics store, both inputs must carry the same cluster identity label. Missing scrape data needs its own alert.

Validate against the intended EKS context before rollout:

```sh
kubectl --context <eks-context> apply --dry-run=server -f .aws/eks-deployment-alert.yaml
```

Deploy through the [infrastructure repository](../infra). Alert delivery uses the cluster's existing Alertmanager routes.

## Investigate

1. Compare desired and available replicas with `kubectl -n launchbase get deployment api`.
2. Run `kubectl -n launchbase describe deployment api` to inspect rollout conditions and identify its ReplicaSet. Inspect affected pods and events for scheduling failures, image pull errors or failing readiness probes.
3. For pods that receive traffic, use the [API traces](../observability/traces/README.md) and [request logs](../observability/logs/README.md) to investigate application errors.
