const photoByPlace = {
  "경복궁": ["gyeongbokgung", "Gyeongbokgung(palace) Geunjeongjeon(hall).jpg", "Brady Bellini", "CC0 1.0"],
  "북한산": ["bukhansan", "View from Bukhansan National Park (Seoul, South Korea).jpg", "Rfqii", "CC BY-SA 4.0"],
  "국립중앙박물관": ["museumseoul", "Exterior of the National Museum of Korea in Seoul.jpg", "Ethan Doyle White", "CC BY-SA 4.0"],
  "남산서울타워": ["namsan", "Namsan Mountain and Seoul Tower (49174479408).jpg", "Matt Kieffer", "CC BY-SA 2.0"],
  "북촌한옥마을": ["bukchon", "Bukchon Hanok Village, Seoul (48732706108).jpg", "Matt Kieffer", "CC BY-SA 2.0"],
  "반포한강공원": ["banpo", "Hangang Park (69068419).jpeg", "Jaeseop An", "CC BY-SA 3.0"],
  "해운대해수욕장": ["haeundae", "Busan City Haeundae Beach.jpg", "부산광역시", "공공누리 제1유형", "https://www.kogl.or.kr/recommend/recommendDivView.do?recommendIdx=17856&division=img"],
  "광안리해수욕장": ["gwangalli", "Gwangalli Beach and Gwangan Bridge Busan.jpg", "Masterhatch", "CC BY-SA 4.0"],
  "감천문화마을": ["gamcheon", "Colorful houses in Gamcheon Culture Village at sunset in Busan South Korea.jpg", "Basile Morin", "CC BY-SA 4.0"],
  "태종대": ["taejongdae", "Korea-Busan-Taejongdae-05.jpg", "*intacto", "CC BY 2.0"],
  "해동용궁사": ["yonggungsa", "Haedong Yonggungsa, Busan.jpg", "midnight.here", "CC BY-SA 2.0"],
  "부산박물관": ["museumbusan", "Busan Museum.jpg", "neepster", "CC BY-SA 2.0"],
  "경포해변": ["gyeongpo", "Gyeongpo Beach 1.jpg", "Christophe95", "CC BY-SA 4.0"],
  "오죽헌": ["ojukheon", "Ojukheon.jpg", "Christophe95", "CC BY-SA 4.0"],
  "안목해변": ["anmok", "Anmok Beach 20220430 009.jpg", "Mobius6", "CC BY-SA 4.0"],
  "정동진해변": ["jeongdongjin", "Jeongdongjin Beach.jpg", "Loewelad", "CC BY-SA 3.0"],
  "강릉선교장": ["seongyojang", "Korea-Gangneung-Seongyojang-01.jpg", "Klaus314", "퍼블릭 도메인"],
  "오대산 소금강계곡": ["sogeumgang", "명주 청학동 소금강.jpg", "문화재청", "공공누리 제1유형", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=15,00010000,32"],
};

const licenses = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "공공누리 제1유형": "https://www.kogl.or.kr/info/licenseType1.do",
};

const regionGroup = document.querySelector("#region-buttons");
const resultsTitle = document.querySelector("#places-title");
const resultCount = document.querySelector("#place-count");
const grid = document.querySelector("#place-grid");
const status = document.querySelector("#place-status");
const template = document.querySelector("#place-template");
const creditList = document.querySelector("#photo-credits");

async function loadPlaces() {
  const snapshot = typeof localPlaces === "undefined" ? null : localPlaces;
  if (location.protocol === "file:") {
    return snapshot;
  }

  try {
    const response = await fetch("data/places.json");
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.regions) && Array.isArray(data.places)) {
        return data;
      }
    }
  } catch {
    // The same snapshot also keeps the app available when the network drops.
  }

  return snapshot;
}

function createCard(place) {
  const card = template.content.cloneNode(true);
  const image = card.querySelector("img");
  const photo = Object.hasOwn(photoByPlace, place.name) ? photoByPlace[place.name] : null;

  if (photo) {
    image.dataset.photo = photo[0];
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = `assets/${photo[0]}.jpg`;
  } else {
    image.remove();
  }

  card.querySelector(".place-kind").textContent = place.kind;
  card.querySelector("h3").textContent = place.name;
  card.querySelector(".place-description").textContent = place.desc;

  const map = card.querySelector(".map-link");
  const query = encodeURIComponent(`${place.region} ${place.name}`);
  map.href = `https://map.kakao.com/link/search/${query}`;
  map.setAttribute("aria-label", `${place.name} 지도에서 보기 (새 탭)`);

  const source = card.querySelector(".source-link");
  if (/^https?:\/\//i.test(place.source)) {
    source.href = place.source;
    source.setAttribute("aria-label", `${place.name} 출처 (새 탭)`);
  } else {
    source.remove();
  }

  return card;
}

function renderPhotoCredits(places) {
  const photographedPlaces = new Set(["경포해변", ...places.map(place => place.name)]);
  for (const name of photographedPlaces) {
    if (!Object.hasOwn(photoByPlace, name)) continue;
    const [, file, photographer, license, source] = photoByPlace[name];
    const credit = document.createElement("li");
    const photoLink = document.createElement("a");
    photoLink.href = source ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;
    photoLink.textContent = name;
    credit.append(photoLink, ` · ${photographer} · `);

    if (licenses[license]) {
      const licenseLink = document.createElement("a");
      licenseLink.href = licenses[license];
      licenseLink.textContent = license;
      credit.append(licenseLink);
    } else {
      credit.append(license);
    }

    creditList.append(credit);
  }
}

function renderTravelGuide({ regions, places }) {
  const placesByRegion = new Map(regions.map(region => [region, []]));
  for (const place of places) {
    placesByRegion.get(place.region)?.push(place);
  }

  const buttons = regions.map(region => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = region;
    button.dataset.region = region;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => showRegion(button));
    return button;
  });

  function showRegion(selectedButton) {
    const region = selectedButton.dataset.region;
    const regionPlaces = placesByRegion.get(region);
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button === selectedButton));
    }

    resultsTitle.textContent = `${region}에서 가볼 만한 곳`;
    resultCount.textContent = `${regionPlaces.length}곳`;
    status.textContent = regionPlaces.length ? "" : `${region} 여행지는 준비 중이에요.`;
    status.hidden = regionPlaces.length > 0;

    const cards = document.createDocumentFragment();
    for (const place of regionPlaces) {
      cards.append(createCard(place));
    }
    grid.replaceChildren(cards);
  }

  regionGroup.replaceChildren(...buttons);
  if (buttons.length) {
    showRegion(buttons[0]);
  } else {
    status.textContent = "표시할 지역이 없어요.";
    status.hidden = false;
  }

  renderPhotoCredits(places);
}

loadPlaces().then(data => {
  if (data) {
    renderTravelGuide(data);
  } else {
    status.textContent = "여행지 데이터를 불러오지 못했어요.";
    status.hidden = false;
  }
});
