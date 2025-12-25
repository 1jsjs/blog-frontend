import API from "../api.js";
import Auth from "../auth.js";
import Router from "../router.js";

class ReadPage {
  static async render({ params }) {
    const mainElement = document.querySelector(".page__main");
    const postId = params.id;

    if (!postId) {
      mainElement.innerHTML = `
        <div style="text-align: center; padding: 50px;">
          <p>잘못된 접근입니다.</p>
          <a href="#/">메인으로 돌아가기</a>
        </div>
      `;
      return;
    }

    // 로딩 표시
    mainElement.innerHTML = `
      <div style="text-align: center; padding: 50px;">Loading...</div>
    `;

    try {
      // 게시글 정보 가져오기
      const post = await API.get(`/posts/${postId}`);
      // 추천 게시글 가져오기
      const relatedPosts = await API.get(`/posts/${postId}/related`);

      this.renderPost(post, relatedPosts);
    } catch (error) {
      console.error("Failed to load post:", error);
      mainElement.innerHTML = `
        <div style="text-align: center; padding: 50px;">
          <p>게시글을 불러오는데 실패했습니다.</p>
          <a href="#/">메인으로 돌아가기</a>
        </div>
      `;
    }
  }

  static renderPost(post, relatedPosts) {
    const mainElement = document.querySelector(".page__main");
    const currentUser = Auth.getCurrentUser();
    const isAuthor = currentUser && currentUser.email === post.author;

    const date = new Date(post.regdate).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });

    const thumbnail = post.thumbnail || "./assets/images/dummy-image-1.png";

    // 삭제 버튼은 작성자만 볼 수 있음
    const deleteButton = isAuthor
      ? `<button class="page__read-btn" id="delete-btn">삭제</button>`
      : "";

    mainElement.innerHTML = `
      <!-- ReadArea -->
      <article class="page__read">
        <section>
          <strong class="page__read-tag">${post.category}</strong>
          <h2 class="page__read-title">${post.title}</h2>
          <div class="page__read-meta-group">
            <p class="page__read-profile">${post.username || post.author} • ${date}</p>
            ${deleteButton}
          </div>
          <img
            src="${thumbnail}"
            alt="${post.title}"
            class="page__read-image"
            onerror="this.src='./assets/images/dummy-image-1.png'"
          />
        </section>
        <section class="page__read-desc">
          ${this.formatDescription(post.desc)}
        </section>
      </article>
      <!-- RecommendationArea -->
      <article class="page__recommend">
        <h3 class="page__recommend-title">Recommend Reading</h3>
        <ul class="page__recommend-lists" id="recommend-list">
          ${this.renderRelatedPosts(relatedPosts)}
        </ul>
      </article>
    `;

    // 삭제 버튼 이벤트
    if (isAuthor) {
      this.initDeleteButton(post.id);
    }
  }

  static formatDescription(desc) {
    // 줄바꿈을 <p> 태그로 변환
    const paragraphs = desc.split("\n").filter((p) => p.trim());
    return paragraphs.map((p) => `<p>${p}</p>`).join("");
  }

  static renderRelatedPosts(posts) {
    if (posts.length === 0) {
      return `
        <li style="text-align: center; padding: 20px;">
          추천 게시글이 없습니다.
        </li>
      `;
    }

    return posts
      .map((post) => {
        const thumbnail = post.thumbnail || "./assets/images/dummy-image-1.png";
        const excerpt =
          post.desc.length > 200 ? post.desc.slice(0, 200) + "..." : post.desc;

        return `
          <li>
            <a href="#/read/${post.id}">
              <div class="page__recommend-list">
                <img
                  src="${thumbnail}"
                  alt="${post.title}"
                  class="page__recommend-img"
                  onerror="this.src='./assets/images/dummy-image-1.png'"
                />
                <div>
                  <h4 class="page__recommend-subtitle">${post.title}</h4>
                  <p class="page__recommend-desc">${excerpt}</p>
                </div>
              </div>
            </a>
          </li>
        `;
      })
      .join("");
  }

  static initDeleteButton(postId) {
    const deleteBtn = document.getElementById("delete-btn");

    deleteBtn.addEventListener("click", async () => {
      if (!confirm("정말 삭제하시겠습니까?")) {
        return;
      }

      try {
        const result = await API.delete(`/posts/${postId}`);

        if (result.success) {
          alert("삭제되었습니다.");
          Router.navigate("/");
        }
      } catch (error) {
        alert(error.message || "삭제에 실패했습니다.");
      }
    });
  }
}

export default ReadPage;
