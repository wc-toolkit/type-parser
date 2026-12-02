import path from "path";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getTsProgram, typeParserPlugin } from "../cem-plugin.js";

const fixtureDir = path.resolve("src/__fixtures__/type-serialization");
const originalCwd = process.cwd();

interface ParsedMember {
  name: string;
  type?: { text: string };
  parsedType?: { text: string };
}

function analyzeMyEl(members: ParsedMember[]) {
  const plugin = typeParserPlugin({ parseObjectTypes: "none" });
  const program = getTsProgram(ts, ["my-el.ts"], "tsconfig.json");

  const sourceFile = program
    .getSourceFiles()
    .find((sf) => sf.fileName.endsWith("my-el.ts"))!;
  let classNode: ts.ClassDeclaration | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isClassDeclaration(node) && node.name?.text === "MyEl") {
      classNode = node;
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);

  const moduleDoc = {
    path: sourceFile.fileName,
    declarations: [{ kind: "class", name: "MyEl", members }],
  };

  plugin.analyzePhase({ ts, node: sourceFile, moduleDoc, context: {} });
  plugin.analyzePhase({ ts, node: classNode, moduleDoc, context: {} });
  return moduleDoc.declarations[0].members;
}

function parsedTextOf(members: ParsedMember[], name: string) {
  return members.find((m) => m.name === name)?.parsedType?.text;
}

describe("type serialization", () => {
  beforeEach(() => {
    process.chdir(fixtureDir);
  });

  afterEach(() => {
    process.chdir(originalCwd);
    vi.restoreAllMocks();
  });

  test("parenthesizes union element types in arrays", () => {
    const members = analyzeMyEl([
      { name: "targets", type: { text: "Target[] | undefined" } },
    ]);

    expect(parsedTextOf(members, "targets")).toEqual(
      "('_blank' | '_self')[] | undefined",
    );
  });

  test("escapes string literals containing quotes, backslashes, and newlines", () => {
    const members = analyzeMyEl([
      { name: "quote", type: { text: "Quote | undefined" } },
    ]);

    expect(parsedTextOf(members, "quote")).toEqual(
      String.raw`'it\'s' | 'say "hi"' | 'C:\\new' | 'line\nbreak' | undefined`,
    );
  });

  test("emits bigint literals as valid TypeScript", () => {
    const members = analyzeMyEl([
      { name: "big", type: { text: "Big | undefined" } },
    ]);

    expect(parsedTextOf(members, "big")).toEqual("10n | 20n | undefined");
  });

  test("renders function types with their call signature", () => {
    const members = analyzeMyEl([
      { name: "format", type: { text: "Formatter | undefined" } },
    ]);

    expect(parsedTextOf(members, "format")).toEqual(
      "((value: '_blank' | '_self') => string) | undefined",
    );
  });

  test("expands mapped type properties to their value types", () => {
    const members = analyzeMyEl([
      { name: "map", type: { text: "TargetMap | undefined" } },
    ]);

    expect(parsedTextOf(members, "map")).toEqual(
      "{ x: '_blank' | '_self', y: '_blank' | '_self' } | undefined",
    );
  });
});
