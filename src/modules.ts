import { getCallsite } from "@sergei-dyshel/node/callsites";
import { reverseIter } from "@sergei-dyshel/typescript/array";
import { parse } from "node:path";
import type { ExtensionContext } from "vscode";

export namespace Modules {
  export function register(activate: ActivationFunc, deactivate?: DeactivationFunc) {
    const name = parse(getCallsite(1).file).name;
    modules.push({ name, activate, deactivate });
  }

  export async function activateAll(context: ExtensionContext) {
    for (const module of modules) {
      await module.activate(context);
    }
  }

  export async function deactivateAll() {
    for (const module of reverseIter(modules)) {
      if (module.deactivate) await module.deactivate();
    }
  }

  export function fileNames() {
    return modules.map((module) => module.name);
  }
}

type ActivationFunc = (_: ExtensionContext) => void | Promise<void>;
type DeactivationFunc = () => void | Promise<void>;

interface Module {
  name: string;
  activate: ActivationFunc;
  deactivate?: DeactivationFunc;
}

const modules: Module[] = [];
