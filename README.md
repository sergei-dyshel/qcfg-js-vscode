Library for writing VS code extensions.

The package doesn't constitute vscode extension by itself but instead provides common tools and
infra for building such extensions.

To update proposed APIs:

1. Add proposal name t o `enableApiProposal` section of [package.json](package.json). See
   [vscode-dts](https://github.com/microsoft/vscode/tree/main/src/vscode-dts) for list of proposal
   names.
2. Run `npx just dts` in this repository to download new/changed proposals.
3. Due to how _tsc_ compilation works in monorepo you need to add proposals to `package.json` of
   dependent packages and run _dts_ there as well..
