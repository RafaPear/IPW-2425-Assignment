#!/bin/bash

ELASTIC_DIR="$(pwd)/elasticsearch-9.2.2/bin"

if [ ! -f "$ELASTIC_DIR/elasticsearch" ]; then
  echo "❌ Elasticsearch não encontrado em $ELASTIC_DIR"
  exit 1
fi

echo "🚀 A iniciar Elasticsearch..."

# Force usage of local JAVA_HOME if available, fixing "bundled JDK not found" errors
if [ -n "$JAVA_HOME" ]; then
  export ES_JAVA_HOME="$JAVA_HOME"
fi

"$ELASTIC_DIR/elasticsearch"
