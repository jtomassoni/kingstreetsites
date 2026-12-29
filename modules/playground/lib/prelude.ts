export const PLAYGROUND_PRELUDE = `
class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

class GraphNode {
  constructor(val = 0, neighbors = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}

function listFromArray(values) {
  const dummy = new ListNode(0);
  let curr = dummy;
  for (const val of values) {
    curr.next = new ListNode(val);
    curr = curr.next;
  }
  return dummy.next;
}

function arrayFromList(head) {
  const out = [];
  const seen = new Set();
  let curr = head;
  while (curr) {
    if (seen.has(curr)) throw new Error("Cycle detected in linked list result");
    seen.add(curr);
    out.push(curr.val);
    curr = curr.next;
  }
  return out;
}

function graphFromAdj(adjList) {
  if (!adjList.length) return null;
  const nodes = adjList.map((_, i) => new GraphNode(i + 1));
  adjList.forEach((neighbors, i) => {
    nodes[i].neighbors = neighbors.map((n) => nodes[n - 1]);
  });
  return nodes[0];
}

function adjFromGraph(node) {
  if (!node) return [];
  const byVal = new Map();
  const stack = [node];
  while (stack.length) {
    const curr = stack.pop();
    if (byVal.has(curr.val)) continue;
    byVal.set(curr.val, curr);
    for (const neighbor of curr.neighbors) stack.push(neighbor);
  }
  const max = Math.max(...byVal.keys());
  const adj = [];
  for (let i = 1; i <= max; i++) {
    const curr = byVal.get(i);
    adj.push(curr ? curr.neighbors.map((n) => n.val) : []);
  }
  return adj;
}

function cloneJson(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}
`;
