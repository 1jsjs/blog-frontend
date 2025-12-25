import Auth from "../auth.js";
import Router from "../router.js";

class AuthPage {
  static render() {
    const mainElement = document.querySelector(".page__main");

    mainElement.innerHTML = `
      <article class="page-auth">
        <section class="page-auth__container">
          <nav class="page-auth__toggle">
            <button
              id="login-tab"
              class="page-auth__toggle-button page-auth__toggle-button--active"
            >
              로그인
            </button>
            <button id="signup-tab" class="page-auth__toggle-button">
              회원가입
            </button>
          </nav>

          <div class="page-auth__form-section">
            <!-- 로그인 폼 -->
            <form class="auth-form auth-form--active" id="login-form">
              <label for="login-email" class="a11y-hidden">이메일</label>
              <input
                type="email"
                id="login-email"
                class="auth-form__input"
                placeholder="이메일"
                required
              />

              <label for="login-password" class="a11y-hidden">비밀번호</label>
              <input
                type="password"
                id="login-password"
                class="auth-form__input"
                placeholder="비밀번호"
                required
              />

              <button type="submit" class="auth-form__submit">로그인</button>
              <div id="login-message" class="auth-message"></div>
            </form>

            <!-- 회원가입 폼 -->
            <form class="auth-form" id="signup-form">
              <label for="signup-email" class="a11y-hidden">이메일</label>
              <input
                type="email"
                id="signup-email"
                class="auth-form__input"
                placeholder="이메일"
                required
              />
              <label for="signup-name" class="a11y-hidden">이름</label>
              <input
                type="text"
                id="signup-name"
                class="auth-form__input"
                placeholder="이름"
                required
              />
              <label for="signup-password" class="a11y-hidden">비밀번호</label>
              <input
                type="password"
                id="signup-password"
                class="auth-form__input"
                placeholder="비밀번호"
                required
              />

              <label for="signup-confirm-password" class="a11y-hidden">
                비밀번호 확인
              </label>
              <input
                type="password"
                id="signup-confirm-password"
                class="auth-form__input"
                placeholder="비밀번호 확인"
                required
              />

              <button type="submit" class="auth-form__submit">
                회원가입
              </button>
              <div id="signup-message" class="auth-message"></div>
            </form>
          </div>
        </section>
      </article>
    `;

    this.initFormToggle();
    this.initLoginForm();
    this.initSignupForm();
  }

  // 탭 전환
  static initFormToggle() {
    const loginTab = document.getElementById("login-tab");
    const signupTab = document.getElementById("signup-tab");
    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");

    loginTab.addEventListener("click", () => {
      loginTab.classList.add("page-auth__toggle-button--active");
      signupTab.classList.remove("page-auth__toggle-button--active");
      loginForm.classList.add("auth-form--active");
      signupForm.classList.remove("auth-form--active");
    });

    signupTab.addEventListener("click", () => {
      signupTab.classList.add("page-auth__toggle-button--active");
      loginTab.classList.remove("page-auth__toggle-button--active");
      signupForm.classList.add("auth-form--active");
      loginForm.classList.remove("auth-form--active");
    });
  }

  // 로그인 폼 처리
  static initLoginForm() {
    const loginForm = document.getElementById("login-form");
    const messageDiv = document.getElementById("login-message");

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      if (!email || !password) {
        messageDiv.textContent = "이메일과 비밀번호를 입력해주세요.";
        messageDiv.style.color = "red";
        return;
      }

      messageDiv.textContent = "로그인 중...";
      messageDiv.style.color = "#666";

      const result = await Auth.login(email, password);

      if (result.success) {
        messageDiv.textContent = "로그인 성공!";
        messageDiv.style.color = "green";
        // 메인 페이지로 이동
        setTimeout(() => {
          Router.navigate("/");
        }, 500);
      } else {
        messageDiv.textContent = result.message || "로그인에 실패했습니다.";
        messageDiv.style.color = "red";
      }
    });
  }

  // 회원가입 폼 처리
  static initSignupForm() {
    const signupForm = document.getElementById("signup-form");
    const messageDiv = document.getElementById("signup-message");

    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("signup-email").value.trim();
      const username = document.getElementById("signup-name").value.trim();
      const password = document.getElementById("signup-password").value;
      const confirmPassword = document.getElementById("signup-confirm-password").value;

      if (!email || !username || !password || !confirmPassword) {
        messageDiv.textContent = "모든 필드를 입력해주세요.";
        messageDiv.style.color = "red";
        return;
      }

      if (password !== confirmPassword) {
        messageDiv.textContent = "비밀번호가 일치하지 않습니다.";
        messageDiv.style.color = "red";
        return;
      }

      if (password.length < 6) {
        messageDiv.textContent = "비밀번호는 최소 6자 이상이어야 합니다.";
        messageDiv.style.color = "red";
        return;
      }

      messageDiv.textContent = "회원가입 중...";
      messageDiv.style.color = "#666";

      const result = await Auth.register(email, username, password);

      if (result.success) {
        messageDiv.textContent = "회원가입 성공! 로그인해주세요.";
        messageDiv.style.color = "green";

        // 이메일 저장
        const signupEmail = email;

        // 로그인 탭으로 전환
        setTimeout(() => {
          document.getElementById("login-tab").click();
          // 로그인 폼에 이메일 자동 입력
          document.getElementById("login-email").value = signupEmail;
          signupForm.reset();
        }, 1000);
      } else {
        messageDiv.textContent = result.message || "회원가입에 실패했습니다.";
        messageDiv.style.color = "red";
      }
    });
  }
}

export default AuthPage;
