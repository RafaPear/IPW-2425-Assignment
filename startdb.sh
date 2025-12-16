#!/bin/bash

ELASTIC_DIR="$(pwd)/elasticsearch-9.2.2/bin"

if [ ! -f "$ELASTIC_DIR/elasticsearch" ]; then
  echo "❌ Elasticsearch não encontrado em $ELASTIC_DIR"
  exit 1
fi

echo "🚀 A iniciar Elasticsearch..."
"$ELASTIC_DIR/elasticsearch"
