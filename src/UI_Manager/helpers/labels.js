// Names shown to people for each configuration parameter.
// Presentation only, so they live in the UI Manager (the Database keeps the
// technical names that Inven!RA uses).

const LABELS = {
  tipos_de_tratamento_de_superficie_dos_metais: "Tipo de tratamento de superfície",
  tipos_de_metais: "Tipo de metal",
  normas_a_utilizar: "Norma a utilizar",
};

// Label for a parameter, or its technical name if it has no label.
function labelOf(name) {
  return LABELS[name] || name;
}

module.exports = { labelOf };
