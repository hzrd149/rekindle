export function css(template: TemplateStringsArray) {
  return <style safe>{template.join("")}</style>;
}
