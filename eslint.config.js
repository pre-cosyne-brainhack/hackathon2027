// Found by eslint at the repo root, so `npm run lint` and the pre-commit eslint hook (which runs the
// repo's own eslint from node_modules, see .pre-commit-config.yaml) need no --config. The rules
// themselves are shared by every BBQS app and live in @brain-bbqs/config.
import { createEslintConfig } from "@brain-bbqs/config/eslint";

export default createEslintConfig({
  tsconfigRootDir: import.meta.dirname,
  complexity: 15,
});
