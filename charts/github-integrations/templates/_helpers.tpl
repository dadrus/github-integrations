{{- define "github-integrations.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" | quote }}
app.kubernetes.io/name: {{ .Chart.Name | quote }}
app.kubernetes.io/instance: {{ .Release.Name | quote }}
app.kubernetes.io/version: {{ splitList "@" .Chart.AppVersion | first | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service | quote }}
{{- end }}
