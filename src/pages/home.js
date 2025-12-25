import API from "../api.js";

class HomePage {
  static async render({ query }) {
    const mainElement = document.querySelector(".page__main");

    // 검색어가 있는지 확인
    const searchQuery = query.q || "";

    // HTML 구조 생성
    mainElement.innerHTML = `
      <!-- Search -->
      <section class="search-area">
        <article class="search-area__search">
          <h2 class="search-area__title">Blog Project</h2>
          <p class="search-area__description">
            A Blog About Food, Experience, and Recipes.
          </p>
          <form method="get" class="search-area__form" id="search-form">
            <input
              type="text"
              name="q"
              placeholder="Search"
              class="search-area__input"
              id="search-input"
              value="${searchQuery}"
              autocomplete="off"
            />
            <button type="submit" class="search-area__submit">
              <img
                src="./assets/images/search.png"
                alt="search-icon"
                class="search-area__icon"
              />
            </button>
          </form>
        </article>
      </section>
      <!-- PostArea -->
      <section class="posts-area" id="posts-area">
        <div style="text-align: center; padding: 50px;">Loading...</div>
      </section>
    `;

    // 검색 기능 초기화
    this.initSearch();

    // 게시글 로드
    await this.loadPosts(searchQuery);
  }

  static initSearch() {
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");
    let debounceTimer;

    // 폼 제출 방지 및 검색 처리
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (query) {
        window.location.hash = `#/?q=${encodeURIComponent(query)}`;
      } else {
        window.location.hash = "#/";
      }
    });

    // 디바운스 검색 (300ms)
    searchInput.addEventListener("input", (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const query = e.target.value.trim();
        if (query) {
          window.location.hash = `#/?q=${encodeURIComponent(query)}`;
        } else {
          window.location.hash = "#/";
        }
      }, 300);
    });
  }

  static async loadPosts(searchQuery) {
    const postsArea = document.getElementById("posts-area");

    try {
      let posts;
      if (searchQuery) {
        // 검색 API 호출
        posts = await API.get(`/posts/search?title=${encodeURIComponent(searchQuery)}`);
      } else {
        // 전체 목록 API 호출
        posts = await API.get("/posts");
      }

      // 게시글 렌더링
      if (posts.length === 0) {
        postsArea.innerHTML = `
          <div style="text-align: center; padding: 50px;">
            <p>게시글이 없습니다.</p>
          </div>
        `;
        return;
      }

      postsArea.innerHTML = posts.map((post) => this.createPostCard(post)).join("");
    } catch (error) {
      console.error("Failed to load posts:", error);
      postsArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
          <p>게시글을 불러오는데 실패했습니다.</p>
        </div>
      `;
    }
  }

  static createPostCard(post) {
    const date = new Date(post.regdate).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });

    // 썸네일이 없으면 기본 이미지 사용
    const thumbnail = post.thumbnail || "./assets/images/dummy-image-1.png";

    // 내용 미리보기 (200자로 제한)
    const excerpt = post.desc.length > 200 ? post.desc.slice(0, 200) + "..." : post.desc;

    return `
      <article class="posts-area__post">
        <a href="#/read/${post.id}" class="posts-area__post-link">
          <img
            src="${thumbnail}"
            alt="${post.title}"
            class="posts-area__post-image"
            onerror="this.src='./assets/images/dummy-image-1.png'"
          />
          <em class="posts-area__post-tag">${post.category}</em>
          <h2 class="posts-area__post-title">${post.title}</h2>
          <p class="posts-area__post-meta">
            ${post.username || post.author} • ${date}
          </p>
          <p class="posts-area__post-excerpt">${excerpt}</p>
        </a>
      </article>
    `;
  }
}

export default HomePage;
