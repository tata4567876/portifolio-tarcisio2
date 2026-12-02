var portfolio = null;
var adminKey = "";
var editing = false;
var activeArea = "Todas";

var subjectsList = document.getElementById("subjects-list");
var projectsList = document.getElementById("projects-list");
var contactsList = document.getElementById("contacts-list");
var tabs = document.getElementById("tabs");
var notice = document.getElementById("notice");
var editButton = document.getElementById("edit-button");

function showNotice(message, isError) {
  notice.textContent = message;
  notice.classList.toggle("error", Boolean(isError));
  notice.classList.add("visible");

  window.setTimeout(function () {
    notice.classList.remove("visible");
  }, 4000);
}

async function requestApi(url, options) {
  var response = await fetch(url, options);
  var result = null;

  if (response.status !== 204) {
    result = await response.json();
  }

  if (!response.ok) {
    throw new Error(result && result.error ? result.error : "A API retornou um erro.");
  }

  return result;
}

function createElement(tag, className, text) {
  var element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  return element;
}

function markEditable(element, resource, id, field) {
  element.dataset.editable = "true";
  element.dataset.resource = resource;
  element.dataset.recordId = id;
  element.dataset.field = field;
  element.contentEditable = editing;
}

function setImage(element, image) {
  if (!image) {
    element.textContent = "Foto do trabalho";
    return;
  }

  var picture = createElement("img");
  picture.src = "/" + image.path;
  picture.alt = image.alt_text;
  element.appendChild(picture);

  var removeButton = createElement("button", "rm image-remove", "Remover");
  removeButton.type = "button";
  removeButton.dataset.imageId = image.id;
  removeButton.hidden = !editing;
  element.appendChild(removeButton);
}

function createSubjectCard(subject) {
  var card = createElement("article", "card subject-card");
  card.dataset.area = subject.area;
  card.dataset.slug = subject.slug;

  var picture = createElement("div", "ph");
  picture.dataset.ownerType = "subject";
  picture.dataset.ownerSlug = subject.slug;

  var cover = subject.images.find(function (image) {
    return image.is_cover;
  });
  setImage(picture, cover);

  if (!cover) {
    picture.classList.add("empty");
  }

  var body = createElement("div", "b");
  body.appendChild(createElement("div", "area", subject.area));

  var title = createElement("h3", "", subject.title);
  markEditable(title, "subjects", subject.slug, "title");
  body.appendChild(title);

  var description = createElement("p", "", subject.description);
  markEditable(description, "subjects", subject.slug, "description");
  body.appendChild(description);

  var technologies = createElement("div", "tech", subject.technologies);
  markEditable(technologies, "subjects", subject.slug, "technologies");
  body.appendChild(technologies);

  card.appendChild(picture);
  card.appendChild(body);
  return card;
}

function createProjectCard(project) {
  var card = createElement("article", "card feat project-card");
  card.dataset.slug = project.slug;

  var body = createElement("div", "b");
  body.appendChild(createElement("div", "area", "Projeto"));

  var title = createElement("h3", "", project.title);
  markEditable(title, "projects", project.slug, "title");
  body.appendChild(title);

  var subtitle = createElement("p", "lead", project.subtitle);
  markEditable(subtitle, "projects", project.slug, "subtitle");
  body.appendChild(subtitle);

  var description = createElement("p", "", project.description);
  markEditable(description, "projects", project.slug, "description");
  body.appendChild(description);

  if (project.my_part) {
    var myPart = createElement("p");
    myPart.appendChild(document.createTextNode("Minha parte: "));
    var myPartText = createElement("span", "", project.my_part);
    markEditable(myPartText, "projects", project.slug, "my_part");
    myPart.appendChild(myPartText);
    body.appendChild(myPart);
  }

  var technologies = createElement("div", "tech", project.technologies);
  markEditable(technologies, "projects", project.slug, "technologies");
  body.appendChild(technologies);
  card.appendChild(body);

  if (project.images.length) {
    var galleryTitle = createElement("h3", "titulo-bloco", "Imagens do projeto");
    card.appendChild(galleryTitle);

    var gallery = createElement("div", "gal");
    project.images.forEach(function (image) {
      var figure = createElement("figure");
      var picture = createElement("div", "ph project-image");
      setImage(picture, image);
      figure.appendChild(picture);
      figure.appendChild(createElement("figcaption", "", image.alt_text));
      gallery.appendChild(figure);
    });

    card.appendChild(gallery);
  }

  var groups = {};
  project.details.forEach(function (detail) {
    if (!groups[detail.group]) {
      groups[detail.group] = [];
    }

    groups[detail.group].push(detail);
  });

  Object.keys(groups).forEach(function (group) {
    card.appendChild(createElement("h3", "titulo-bloco", group));
    var details = createElement("div", "two");

    groups[group].forEach(function (detail) {
      var box = createElement("div", "box");
      box.appendChild(createElement("b", "", detail.title));
      box.appendChild(document.createTextNode(detail.description));
      details.appendChild(box);
    });

    card.appendChild(details);
  });

  var addImageButton = createElement("button", "btn add-image-button", "Adicionar imagem");
  addImageButton.type = "button";
  addImageButton.dataset.ownerType = "project";
  addImageButton.dataset.ownerSlug = project.slug;
  addImageButton.hidden = !editing;
  card.appendChild(addImageButton);

  return card;
}

function createContactCard(contact) {
  var card = createElement("div", "box");
  var label = createElement("b", "", contact.label);
  markEditable(label, "contacts", contact.type, "label");

  var value = createElement("span", "", contact.value);
  markEditable(value, "contacts", contact.type, "value");

  card.appendChild(label);
  card.appendChild(value);
  return card;
}

function showSubjects() {
  var areas = ["Todas"];
  subjectsList.textContent = "";
  tabs.textContent = "";

  portfolio.subjects.forEach(function (subject) {
    if (!areas.includes(subject.area)) {
      areas.push(subject.area);
    }

    subjectsList.appendChild(createSubjectCard(subject));
  });

  areas.forEach(function (area) {
    var button = createElement("button", "tab", area);
    button.type = "button";

    if (area === activeArea) {
      button.classList.add("on");
    }

    button.onclick = function () {
      activeArea = area;
      showSubjects();
    };

    tabs.appendChild(button);
  });

  Array.from(subjectsList.children).forEach(function (card) {
    card.hidden = activeArea !== "Todas" && card.dataset.area !== activeArea;
  });

  document.getElementById("subject-count").textContent = portfolio.subjects.length;
}

function showProjects() {
  projectsList.textContent = "";

  portfolio.projects.forEach(function (project) {
    projectsList.appendChild(createProjectCard(project));
  });

  document.getElementById("project-count").textContent = portfolio.projects.length;
}

function showContacts() {
  contactsList.textContent = "";

  portfolio.contacts.forEach(function (contact) {
    contactsList.appendChild(createContactCard(contact));
  });
}

function showPortfolio() {
  showSubjects();
  showProjects();
  showContacts();
  document.body.classList.toggle("edit", editing);
}

async function loadPortfolio() {
  try {
    portfolio = await requestApi("/api/portfolio");
    showPortfolio();
  } catch (error) {
    showNotice("Não consegui carregar os dados: " + error.message, true);
    subjectsList.textContent = "Confira se o servidor e o banco de dados estão iniciados.";
    projectsList.textContent = "";
    contactsList.textContent = "";
  }
}

function toggleEditableFields() {
  document.querySelectorAll("[data-editable]").forEach(function (element) {
    element.contentEditable = editing;
  });

  document.querySelectorAll(".image-remove, .add-image-button").forEach(function (button) {
    button.hidden = !editing;
  });
}

async function saveChanges() {
  var changedRecords = new Map();

  document.querySelectorAll("[data-editable]").forEach(function (element) {
    var key = element.dataset.resource + ":" + element.dataset.recordId;

    if (!changedRecords.has(key)) {
      changedRecords.set(key, {
        resource: element.dataset.resource,
        id: element.dataset.recordId,
        values: {}
      });
    }

    changedRecords.get(key).values[element.dataset.field] = element.textContent.trim();
  });

  try {
    for (var record of changedRecords.values()) {
      await requestApi(
        "/api/" + record.resource + "/" + encodeURIComponent(record.id),
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-admin-key": adminKey
          },
          body: JSON.stringify(record.values)
        }
      );
    }

    editing = false;
    adminKey = "";
    editButton.textContent = "✏️ Editar";
    await loadPortfolio();
    showNotice("Alterações salvas no banco de dados.");
  } catch (error) {
    showNotice("Não foi possível salvar: " + error.message, true);
  }
}

function chooseImage(ownerType, ownerSlug, isCover) {
  var input = document.createElement("input");
  input.type = "file";
  input.accept = "image/jpeg,image/png,image/webp";

  input.onchange = async function () {
    if (!input.files.length) {
      return;
    }

    var form = new FormData();
    form.append("image", input.files[0]);
    form.append("ownerType", ownerType);
    form.append("ownerSlug", ownerSlug);
    form.append("isCover", String(isCover));

    try {
      await requestApi("/api/images", {
        method: "POST",
        headers: { "x-admin-key": adminKey },
        body: form
      });

      await loadPortfolio();
      showNotice("Imagem salva na pasta do projeto e registrada no banco.");
    } catch (error) {
      showNotice("Não foi possível enviar a imagem: " + error.message, true);
    }
  };

  input.click();
}

async function removeImage(imageId) {
  if (!window.confirm("Remover esta imagem do portfólio?")) {
    return;
  }

  try {
    await requestApi("/api/images/" + imageId, {
      method: "DELETE",
      headers: { "x-admin-key": adminKey }
    });

    await loadPortfolio();
    showNotice("Imagem removida.");
  } catch (error) {
    showNotice("Não foi possível remover a imagem: " + error.message, true);
  }
}

editButton.onclick = function () {
  if (editing) {
    saveChanges();
    return;
  }

  var key = window.prompt("Digite a chave administrativa configurada no arquivo .env:");
  if (!key) {
    return;
  }

  adminKey = key;
  editing = true;
  editButton.textContent = "💾 Salvar";
  document.body.classList.add("edit");
  toggleEditableFields();
};

subjectsList.onclick = function (event) {
  if (event.target.closest(".image-remove")) {
    return;
  }

  var picture = event.target.closest(".ph");
  if (editing && picture) {
    chooseImage("subject", picture.dataset.ownerSlug, true);
  }
};

projectsList.onclick = function (event) {
  var imageButton = event.target.closest(".add-image-button");
  if (editing && imageButton) {
    chooseImage("project", imageButton.dataset.ownerSlug, false);
  }
};

document.addEventListener("click", function (event) {
  var removeButton = event.target.closest(".image-remove");
  if (editing && removeButton) {
    event.preventDefault();
    event.stopPropagation();
    removeImage(removeButton.dataset.imageId);
  }
});

subjectsList.addEventListener("click", function (event) {
  if (event.target.closest(".image-remove")) {
    event.stopPropagation();
  }
});

loadPortfolio();
