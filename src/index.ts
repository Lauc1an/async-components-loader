export type AsyncModule = {
  run: VoidFunction;
};

export const loadComponents = (
  basePath: string = "../components"
): Array<Promise<AsyncModule>> => {
  const components = [
    ...document.querySelectorAll<HTMLElement>("[data-component]"),
  ].map(({ dataset }) => dataset.component);

  const uniqueComponents = [...new Set(components)];

  const requests: Array<Promise<AsyncModule>> = [];
  for (const component of uniqueComponents) {
    if (!component) continue;
    requests.push(import(`${basePath}/${component}/index.ts`));
  }
  return requests;
};

export const loadAsyncModules = (asyncModules: Array<Promise<AsyncModule>>) => {
  return Promise.allSettled(asyncModules).then((resolvedModules) => {
    resolvedModules.forEach((mod) => {
      if (mod.status === "fulfilled") {
        mod.value.run();
      } else {
        console.error(mod.reason);
      }
    });
  });
};

export const init = (basePath?: string) => {
  return loadAsyncModules([...loadComponents(basePath)]);
};
