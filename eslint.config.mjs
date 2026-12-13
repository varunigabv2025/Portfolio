import core from "eslint-config-next/core-web-vitals"
import ts from "eslint-config-next/typescript"
const config = [...core, ...ts, {ignores:["test-results/**"]}]
export default config
