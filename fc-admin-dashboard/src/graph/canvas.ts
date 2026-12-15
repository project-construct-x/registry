import { computed, type Ref } from "vue";
import type { Scene } from "./scene";
import { clip, colorFor, prettyPredicate } from "./terms";

export function useCanvas(scene: Ref<Scene>) {
  const canvasNodes = computed(() =>
    scene.value.bubbles.map((bubble) => ({
      id: bubble.id,
      label: bubble.kind === "literal" ? clip(bubble.label, 28) : clip(bubble.label, 22),
      title: bubble.kind === "literal" ? (bubble.facts[0]?.value ?? bubble.label) : bubble.id,
      kind: bubble.kind,
      color: bubble.kind === "literal" ? "#546E7A" : colorFor(bubble.types)
    }))
  );

  const canvasEdges = computed(() =>
    scene.value.strands.map((strand) => ({
      id: strand.id,
      source: strand.source,
      target: strand.target,
      label: prettyPredicate(strand.predicate),
      literal: strand.target.startsWith("literal:") || strand.source.startsWith("literal:")
    }))
  );

  return { canvasNodes, canvasEdges };
}
