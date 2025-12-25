import Router from "./router.js";

// 전역 라우터 인스턴스
window.appRouter = null;

// 앱 초기화
document.addEventListener("DOMContentLoaded", () => {
  // 라우터 초기화
  window.appRouter = new Router();

  // JBNU 로고 클릭 시 홈으로 이동
  const logoLink = document.querySelector(".page__logo-link");
  if (logoLink) {
    logoLink.href = "#/";
  }

  // 글쓰기 링크
  const writeLink = document.querySelector('.page__nav-link[href="./write.html"]');
  if (writeLink) {
    writeLink.href = "#/write";
  }

  // 인증 링크
  const authLink = document.querySelector('.page__nav-link[href="./login.html"]');
  if (authLink) {
    authLink.href = "#/auth";
  }
});
