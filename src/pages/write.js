import API from "../api.js";
import Auth from "../auth.js";
import Router from "../router.js";

class WritePage {
  static render() {
    const mainElement = document.querySelector(".page__main");
    const user = Auth.getCurrentUser();

    mainElement.innerHTML = `
      <div class="page__write">
        <h2 class="page__write-text">새로운 글 작성</h2>
        <form id="write-form">
          <div class="page__write-form">
            <div class="page__write-group">
              <label for="title" class="page__write-label">제목</label>
              <input
                type="text"
                name="title"
                id="title"
                class="page__write-input"
                placeholder="Type product name"
                required
              />
            </div>
            <div class="page__write-row">
              <div class="page__write-col">
                <label for="category" class="page__write-label">카테고리</label>
                <select id="category" class="page__write-select" required>
                  <option value="">Select category</option>
                  <option value="Travel">Travel</option>
                  <option value="Food">Food</option>
                  <option value="Life">Life</option>
                </select>
              </div>
              <div class="page__write-col">
                <label for="writer" class="page__write-label">작성자</label>
                <input
                  type="text"
                  name="writer"
                  id="writer"
                  class="page__write-input"
                  value="${user ? user.username : ""}"
                  placeholder="Type product name"
                  required
                />
              </div>
            </div>
            <div class="page__write-group">
              <label for="user_avatar" class="page__write-label">썸네일</label>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button type="button" class="page__write-file-btn" id="file-upload-btn">
                  파일 선택
                </button>
                <span id="file-name" style="color: #666; font-size: 0.9rem;">선택된 파일 없음</span>
              </div>
              <input
                class="page__write-file"
                style="display: none;"
                id="user_avatar"
                type="file"
                accept="image/*"
              />
              <div id="thumbnail-preview" style="margin-top: 10px;"></div>
            </div>
            <div class="page__write-group">
              <label for="description" class="page__write-label">내용</label>
              <textarea
                id="description"
                class="page__write-textarea"
                placeholder="Your description here"
                required
              ></textarea>
            </div>
          </div>
          <div id="write-message" style="margin-bottom: 10px; color: red;"></div>
          <button type="submit" class="page--btn">글등록</button>
        </form>
      </div>
    `;

    this.initForm();
    this.initFileUpload();
  }

  static initForm() {
    const form = document.getElementById("write-form");
    const messageDiv = document.getElementById("write-message");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const title = document.getElementById("title").value.trim();
      const category = document.getElementById("category").value;
      const username = document.getElementById("writer").value.trim();
      const description = document.getElementById("description").value.trim();
      const fileInput = document.getElementById("user_avatar");

      if (!title || !category || !username || !description) {
        messageDiv.textContent = "모든 필드를 입력해주세요.";
        return;
      }

      messageDiv.textContent = "게시글 등록 중...";
      messageDiv.style.color = "#666";

      try {
        // 썸네일 이미지 처리
        let thumbnail = null;
        if (fileInput.files && fileInput.files[0]) {
          thumbnail = await this.convertFileToBase64(fileInput.files[0]);
        }

        // 게시글 등록
        const result = await API.post("/posts", {
          title,
          category,
          username,
          desc: description,
          thumbnail,
        });

        messageDiv.textContent = "게시글이 등록되었습니다!";
        messageDiv.style.color = "green";

        // 상세 페이지로 이동
        setTimeout(() => {
          Router.navigate(`/read/${result.id}`);
        }, 500);
      } catch (error) {
        messageDiv.textContent = error.message || "게시글 등록에 실패했습니다.";
        messageDiv.style.color = "red";
      }
    });
  }

  static initFileUpload() {
    const fileInput = document.getElementById("user_avatar");
    const fileUploadBtn = document.getElementById("file-upload-btn");
    const fileNameSpan = document.getElementById("file-name");
    const previewDiv = document.getElementById("thumbnail-preview");

    // 파일 선택 버튼 클릭 시
    fileUploadBtn.addEventListener("click", () => {
      fileInput.click();
    });

    // 파일 선택 시
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        // 파일 이름 표시
        fileNameSpan.textContent = file.name;

        // 미리보기
        const reader = new FileReader();
        reader.onload = (event) => {
          previewDiv.innerHTML = `
            <img src="${event.target.result}" alt="thumbnail preview"
                 style="max-width: 200px; max-height: 200px; object-fit: cover; border-radius: 4px;" />
          `;
        };
        reader.readAsDataURL(file);
      } else {
        fileNameSpan.textContent = "선택된 파일 없음";
        previewDiv.innerHTML = "";
      }
    });
  }

  static convertFileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

export default WritePage;
