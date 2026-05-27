const faqItems = [
  {
    id: "FAQ-0001",
    title: "スキャナーが読み取れない場合はどうすればよいですか？",
    answer:
      "スキャナー本体とタブレットの接続状態を確認してください。改善しない場合は、ケーブルの抜き差し後にPERSPayアプリを再起動してください。それでも解消しない場合は機器担当へ連絡してください。",
    category: "機器",
    audience: "業者向け",
    access: "ログイン限定",
    keywords: ["スキャナー", "読み取り", "接続", "再起動"],
    popular: true,
  },
  {
    id: "FAQ-0002",
    title: "ログインできない場合の確認ポイントを教えてください",
    answer:
      "入力したID、パスワード、利用環境を確認してください。複数回失敗してロックされた場合は、社内担当者または管理者に解除を依頼してください。",
    category: "システム",
    audience: "一般向け",
    access: "公開",
    keywords: ["ログイン", "パスワード", "ロック"],
    popular: true,
  },
  {
    id: "FAQ-0003",
    title: "請求データはどこで確認できますか？",
    answer:
      "請求関連メニューから対象月を選択し、集計結果と明細を確認します。金額や個別案件の確認が必要な場合は、請求担当へエスカレーションしてください。",
    category: "請求",
    audience: "社内向け",
    access: "ログイン限定",
    keywords: ["請求", "明細", "金額", "確認"],
    popular: true,
  },
  {
    id: "FAQ-0004",
    title: "通信エラーが出た場合はどう対応しますか？",
    answer:
      "ネットワーク接続、VPN、端末時刻を確認してください。復旧しない場合は、エラー発生時刻と画面キャプチャを添えてインフラ担当へ連絡してください。",
    category: "インフラ",
    audience: "社内向け",
    access: "ログイン限定",
    keywords: ["通信", "ネットワーク", "VPN", "エラー"],
    popular: false,
  },
  {
    id: "FAQ-0005",
    title: "サービス利用開始までの流れを知りたいです",
    answer:
      "利用申請、アカウント発行、初期設定、操作確認の順に進みます。業者向け・病院向けで必要書類が異なるため、対象セクションの案内を確認してください。",
    category: "サービス",
    audience: "一般向け",
    access: "公開",
    keywords: ["利用開始", "申請", "初期設定"],
    popular: false,
  },
  {
    id: "FAQ-0006",
    title: "返金処理が通常フローに当てはまらない場合はどうしますか？",
    answer:
      "イレギュラー返金は請求担当へエスカレーションし、対象取引、理由、承認者、対応履歴を記録してください。個別金額や個人情報は公開FAQに含めません。",
    category: "イレギュラー",
    audience: "社内向け",
    access: "管理者限定",
    keywords: ["返金", "イレギュラー", "承認", "請求"],
    popular: true,
  },
];

const audiences = [
  {
    name: "一般向け",
    copy: "基本操作やサービス内容を確認できます。",
  },
  {
    name: "業者向け",
    copy: "運用・機器・業務手順を確認できます。",
  },
  {
    name: "病院向け",
    copy: "病院向けの操作情報を確認できます。",
  },
];

const categories = ["すべて", "システム", "インフラ", "機器", "請求", "サービス", "イレギュラー"];

const state = {
  query: "",
  category: "すべて",
  audience: "一般向け",
};

const audienceGrid = document.querySelector("#audienceGrid");
const categoryTabs = document.querySelector("#categoryTabs");
const popularList = document.querySelector("#popularList");
const resultGrid = document.querySelector("#resultGrid");
const resultCount = document.querySelector("#resultCount");
const searchInput = document.querySelector("#searchInput");
const adminDrawer = document.querySelector("#adminDrawer");
const chatWindow = document.querySelector("#chatWindow");
const chatBody = document.querySelector("#chatBody");
const chatInput = document.querySelector("#chatInput");

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[char];
  });
}

function renderAudiences() {
  audienceGrid.innerHTML = audiences
    .map(
      (audience) => `
        <button class="audience-card ${state.audience === audience.name ? "active" : ""}" type="button" data-audience="${audience.name}">
          <strong>${audience.name}</strong>
          <span>${audience.copy}</span>
        </button>
      `,
    )
    .join("");
}

function renderCategories() {
  categoryTabs.innerHTML = categories
    .map(
      (category) => `
        <button class="${state.category === category ? "active" : ""}" type="button" role="tab" aria-selected="${state.category === category}" data-category="${category}">
          ${category}
        </button>
      `,
    )
    .join("");
}

function getVisibleItems() {
  const normalizedQuery = state.query.trim().toLowerCase();
  return faqItems.filter((item) => {
    const categoryMatch = state.category === "すべて" || item.category === state.category;
    const audienceMatch =
      state.audience === "一般向け"
        ? item.audience === "一般向け" || item.access === "公開"
        : item.audience === state.audience || item.access === "公開";
    const searchable = [item.title, item.answer, item.category, item.audience, item.access, ...item.keywords]
      .join(" ")
      .toLowerCase();
    const queryMatch = !normalizedQuery || searchable.includes(normalizedQuery);
    return categoryMatch && audienceMatch && queryMatch;
  });
}

function renderPopular() {
  const popular = faqItems.filter((item) => item.popular).slice(0, 4);
  popularList.innerHTML = popular
    .map(
      (item) => `
        <li>
          <strong>${item.title}</strong>
          <span>${item.category} / ${item.access}</span>
        </li>
      `,
    )
    .join("");
}

function renderResults() {
  const items = getVisibleItems();
  resultCount.textContent = `${items.length}件`;
  resultGrid.innerHTML =
    items
      .map(
        (item) => `
          <article class="faq-card">
            <button type="button" aria-expanded="false">
              <span class="faq-title">
                <span class="pill">${item.category}</span>
                <span class="pill">${item.audience}</span>
                <span class="pill ${item.access !== "公開" ? "locked" : ""}">${item.access}</span>
                <strong>${item.title}</strong>
              </span>
              <span class="chevron" aria-hidden="true"></span>
            </button>
            <div class="faq-answer">${item.answer}</div>
          </article>
        `,
      )
      .join("") || `<article class="faq-card"><div class="faq-answer" style="display:block;padding:18px;">該当するFAQがありません。キーワードやカテゴリを変えて検索してください。</div></article>`;
}

function render() {
  renderAudiences();
  renderCategories();
  renderPopular();
  renderResults();
}

document.addEventListener("click", (event) => {
  const audienceButton = event.target.closest("[data-audience]");
  if (audienceButton) {
    state.audience = audienceButton.dataset.audience;
    render();
    return;
  }

  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    state.category = categoryButton.dataset.category;
    render();
    return;
  }

  const quickTag = event.target.closest("[data-query]");
  if (quickTag) {
    state.query = quickTag.dataset.query;
    searchInput.value = state.query;
    renderResults();
    document.querySelector("#faq").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const faqButton = event.target.closest(".faq-card button");
  if (faqButton) {
    const card = faqButton.closest(".faq-card");
    const isOpen = card.classList.toggle("open");
    faqButton.setAttribute("aria-expanded", String(isOpen));
    return;
  }

  if (event.target.closest("[data-admin-trigger]")) {
    adminDrawer.classList.add("open");
    adminDrawer.setAttribute("aria-hidden", "false");
    return;
  }

  if (event.target.closest("[data-close-admin]")) {
    adminDrawer.classList.remove("open");
    adminDrawer.setAttribute("aria-hidden", "true");
    return;
  }

  if (event.target.closest("[data-login-trigger]")) {
    state.audience = "業者向け";
    render();
    document.querySelector("#audience-title").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  if (event.target.closest("[data-chat-open]")) {
    chatWindow.classList.add("open");
    chatWindow.setAttribute("aria-hidden", "false");
    chatInput.focus();
    return;
  }

  if (event.target.closest("[data-chat-close]")) {
    chatWindow.classList.remove("open");
    chatWindow.setAttribute("aria-hidden", "true");
  }
});

document.querySelector("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = searchInput.value;
  renderResults();
  document.querySelector("#faq").scrollIntoView({ behavior: "smooth", block: "start" });
});

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderResults();
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }

  if (event.key === "Escape") {
    adminDrawer.classList.remove("open");
    adminDrawer.setAttribute("aria-hidden", "true");
    chatWindow.classList.remove("open");
    chatWindow.setAttribute("aria-hidden", "true");
  }
});

document.querySelector("#chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = chatInput.value.trim();
  if (!value) return;

  chatBody.insertAdjacentHTML("beforeend", `<div class="message user">${escapeHtml(value)}</div>`);
  const tokens = value
    .toLowerCase()
    .split(/[\s　、。・,.!?！？]+/)
    .filter(Boolean);
  const match = faqItems.find((item) =>
    [item.title, item.answer, ...item.keywords].some((text) => {
      const normalized = text.toLowerCase();
      return normalized.includes(value.toLowerCase()) || tokens.some((token) => normalized.includes(token));
    }),
  );
  const answer = match
    ? `${match.title}については、${match.answer} 個人情報や権限外の詳細は表示しません。`
    : "該当する承認済みFAQが見つかりません。問い合わせとして管理画面に登録できます。";
  chatBody.insertAdjacentHTML("beforeend", `<div class="message assistant">${escapeHtml(answer)}</div>`);
  chatInput.value = "";
  chatBody.scrollTop = chatBody.scrollHeight;
});

render();
