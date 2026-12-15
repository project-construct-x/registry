<script setup lang="ts">
import { computed, ref } from "vue";
import GraphCanvas from "@/components/GraphCanvas.vue";
import { useCanvas } from "@/graph/canvas";
import { triplesToScene } from "@/graph/scene";
import { prettyPredicate } from "@/graph/terms";
import { EXAMPLE_GROUPS, POST_EXAMPLES, exampleTriples, type PostExample } from "@/postExamples";

const current = ref(POST_EXAMPLES.find(item => item.id === "steinwerk")!);
const literalId = ref<string | null>(null);
const examples = computed(() => POST_EXAMPLES.filter(item => item.group === current.value.group));
const step = computed(() => examples.value.findIndex(item => item.id === current.value.id));
const subject = computed(() => current.value.credential.credentialSubject);
const scene = computed(() => triplesToScene(exampleTriples(examples.value), subject.value.id));
const { canvasNodes, canvasEdges } = useCanvas(scene);
const literal = computed(() => scene.value.bubbles.find(b => b.id === literalId.value)?.facts[0]);

function select(item?: PostExample) {
  if (!item) return;
  current.value = item;
  literalId.value = null;
}

function activate(id: string) {
  const match = examples.value.find(item => item.credential.credentialSubject.id === id);
  if (match) select(match);
  else literalId.value = id;
}
</script>

<template>
  <div>
    <div class="d-flex flex-wrap align-center mb-2 ga-3">
      <h1 class="text-h5">Guided demo</h1>
      <v-chip size="small" color="primary" prepend-icon="mdi-eye-outline">Sample data only</v-chip>
    </div>
    <p class="text-body-2 mb-4">
      Each credential describes a subject. When one subject refers to another by ID, the graph draws a line.
      These examples run in your browser. Nothing is sent to the catalogue.
    </p>
    <div class="d-flex flex-wrap ga-2 mb-4">
      <v-btn v-for="group in EXAMPLE_GROUPS" :key="group"
        :variant="current.group === group ? 'flat' : 'outlined'" color="primary"
        :aria-pressed="current.group === group"
        @click="select(POST_EXAMPLES.find(item => item.group === group))">
        {{ group }}
      </v-btn>
    </div>
    <v-row>
      <v-col cols="12" md="7">
        <div class="map">
          <GraphCanvas :nodes="canvasNodes" :edges="canvasEdges" :focus-id="scene.focusId"
            :selected-id="literalId ?? scene.focusId" @activate="activate" />
        </div>
        <p class="text-body-2 mt-2" aria-live="polite">
          <template v-if="literal">{{ prettyPredicate(literal.predicate) }} · {{ literal.value }}</template>
          <template v-else>Select a subject to follow its links or a small grey bubble to inspect a value.</template>
        </p>
      </v-col>
      <v-col cols="12" md="5">
        <v-card border>
          <v-card-text aria-live="polite">
            <div class="text-caption text-medium-emphasis">
              {{ step + 1 }} of {{ examples.length }} · {{ prettyPredicate(subject.type) }}
            </div>
            <h2 class="text-h6 mb-2">{{ subject.name }}</h2>
            <p>{{ current.hint }}</p>
            <div class="d-flex justify-space-between my-4">
              <v-btn variant="text" :disabled="step === 0" @click="select(examples[step - 1])">Previous</v-btn>
              <v-btn color="primary" variant="tonal" @click="select(examples[step + 1] ?? examples[0])">
                {{ step + 1 === examples.length ? "Start over" : "Next" }}
              </v-btn>
            </div>
            <v-divider class="mb-4" />
            <h3 class="text-subtitle-2 mb-1">Where the claims come from</h3>
            <p class="mb-3">
              The issuer <code>{{ current.credential.issuer }}</code> makes claims about this subject.
              Compare its name and the IDs below with the bubbles and lines on the map.
            </p>
            <pre>{{ JSON.stringify(subject, null, 2) }}</pre>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <p class="text-body-2 mt-5">
      On the live instance, <router-link to="/posted">Posted data</router-link> shows stored assets.
      Use <router-link to="/explore">Explore</router-link> to follow their indexed claims or
      <router-link to="/query">Graph query</router-link> to see matching claims as rows.
    </p>
  </div>
</template>

<style scoped>
.map {
  height: clamp(400px, 60vh, 680px);
}

pre {
  font-size: 0.8rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: #f3f7fb;
  color: #17385a;
  border-radius: 8px;
  padding: 12px;
}
</style>
