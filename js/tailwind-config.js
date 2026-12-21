/* تعريف إعدادات Tailwind المشتركة: الألوان، الخطوط، الحواف */
/* الألوان مرتبطة بمتغيرات CSS حتى تتبدل تلقائياً في الوضع الداكن */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        sable: "rgb(var(--sable-rgb) / <alpha-value>)",
        creme: "rgb(var(--creme-rgb) / <alpha-value>)",
        encre: "rgb(var(--encre-rgb) / <alpha-value>)",
        gris: "rgb(var(--gris-rgb) / <alpha-value>)",
        bordure: "rgb(var(--bordure-rgb) / <alpha-value>)",
        "bordure-douce": "rgb(var(--bordure-douce-rgb) / <alpha-value>)",
        marine: "rgb(var(--marine-rgb) / <alpha-value>)",
        action: "rgb(var(--action-rgb) / <alpha-value>)",
        "action-fonce": "rgb(var(--action-fonce-rgb) / <alpha-value>)",
        cartebleue: "rgb(var(--carte-bleue-rgb) / <alpha-value>)",
        bordurebleue: "rgb(var(--bordure-bleue-rgb) / <alpha-value>)",
        corail: "rgb(var(--corail-rgb) / <alpha-value>)",
        cartecorail: "rgb(var(--carte-corail-rgb) / <alpha-value>)",
        bordurecorail: "rgb(var(--bordure-corail-rgb) / <alpha-value>)",
        pastille: "rgb(var(--pastille-rgb) / <alpha-value>)",
        vert: "rgb(var(--vert-rgb) / <alpha-value>)",
        vertfond: "rgb(var(--vert-fond-rgb) / <alpha-value>)",
        ambre: "rgb(var(--ambre-rgb) / <alpha-value>)",
        ambrefond: "rgb(var(--ambre-fond-rgb) / <alpha-value>)",
        rouge: "rgb(var(--rouge-rgb) / <alpha-value>)",
        rougefond: "rgb(var(--rouge-fond-rgb) / <alpha-value>)",
        surface: "rgb(var(--surface-rgb) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2-rgb) / <alpha-value>)",
        "surface-3": "rgb(var(--surface-3-rgb) / <alpha-value>)"
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "SF Pro Text", "Inter", "system-ui", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
        mono: ["SF Mono", "ui-monospace", "Inter", "Menlo", "Consolas", "monospace"],
      },
      borderRadius: { card: "18px", field: "11px" },
      boxShadow: { float: "none" }
    }
  }
};
