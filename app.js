(() => {
  const places = Array.isArray(window.ROAM_PLACES) ? window.ROAM_PLACES : [];
  const list = document.querySelector("#place-list");
  const filters = document.querySelector("#filters");
  const search = document.querySelector("#search");
  const placeCount = document.querySelector("#place-count");
  let region = "All";

  placeCount.textContent = String(places.length).padStart(2, "0");

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderFilters() {
    filters.replaceChildren();
    const regions = ["All", ...new Set(places.map((place) => place.region))];
    regions.forEach((item) => {
      const button = node("button", item === region ? "selected" : "", item);
      button.type = "button";
      button.addEventListener("click", () => {
        region = item;
        renderFilters();
        renderPlaces();
      });
      filters.append(button);
    });
  }

  function placeCard(place) {
    const article = node("article", "place-row");
    const rank = node("div", `rank rank-${place.color || "coral"}`);
    rank.append(node("span", "", `#${String(place.priority).padStart(2, "0")}`));

    const main = node("div", "place-main");
    main.append(node("p", "", `${place.country} · ${place.region}`));
    main.append(node("h2", "", place.city));
    const tags = node("div", "tag-row");
    (place.tags || []).forEach((tag) => tags.append(node("span", "", tag)));
    main.append(tags);

    const note = node("blockquote", "", `“${place.note || "The details of this trip are still taking shape."}”`);
    const score = node("div", "pull-score");
    score.append(node("span", "", "pull"));
    score.append(node("strong", "", Number(place.score).toFixed(1)));
    const meter = node("div", "meter");
    const fill = node("i");
    fill.style.width = `${Math.max(0, Math.min(100, Number(place.score) * 10))}%`;
    meter.append(fill);
    score.append(meter);
    article.append(rank, main, note, score);
    return article;
  }

  function renderPlaces() {
    const query = search.value.trim().toLowerCase();
    const visible = places.filter((place) => {
      const inRegion = region === "All" || place.region === region;
      const text = `${place.city} ${place.country} ${(place.tags || []).join(" ")} ${place.note || ""}`.toLowerCase();
      return inRegion && text.includes(query);
    });
    list.replaceChildren();
    if (!visible.length) {
      const empty = node("div", "empty");
      empty.append(node("span", "", "NO MATCHES"), node("p", "", "Try another region or search."));
      list.append(empty);
      return;
    }
    visible.forEach((place) => list.append(placeCard(place)));
  }

  search.addEventListener("input", renderPlaces);
  renderFilters();
  renderPlaces();
})();
