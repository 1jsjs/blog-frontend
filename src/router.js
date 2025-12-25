import Auth from "./auth.js";
import HomePage from "./pages/home.js";
import AuthPage from "./pages/auth-page.js";
import WritePage from "./pages/write.js";
import ReadPage from "./pages/read.js";

class Router {
  constructor() {
    this.routes = {
      "/": HomePage,
      "/auth": AuthPage,
      "/write": WritePage,
      "/read/:id": ReadPage,
    };

    this.init();
  }

  init() {
    // 해시 변경 시 라우팅 처리
    window.addEventListener("hashchange", () => this.route());
    // 초기 로드 시 라우팅 처리
    window.addEventListener("load", () => this.route());
  }

  route() {
    // URL 해시 가져오기 (#/write -> /write)
    let path = window.location.hash.slice(1) || "/";

    // 쿼리스트링 분리
    const queryIndex = path.indexOf("?");
    let queryString = "";
    if (queryIndex !== -1) {
      queryString = path.slice(queryIndex);
      path = path.slice(0, queryIndex);
    }

    // 동적 라우팅 처리 (/read/:id)
    let matchedRoute = null;
    let params = {};

    for (const route in this.routes) {
      const routeRegex = this.pathToRegex(route);
      const match = path.match(routeRegex);

      if (match) {
        matchedRoute = this.routes[route];
        // 동적 파라미터 추출
        const paramNames = route.match(/:\w+/g) || [];
        paramNames.forEach((paramName, index) => {
          params[paramName.slice(1)] = match[index + 1];
        });
        break;
      }
    }

    // 쿼리 파라미터 파싱
    const query = this.parseQueryString(queryString);

    // 인증이 필요한 페이지 체크
    if (path === "/write" && !Auth.isLoggedIn()) {
      window.location.hash = "#/auth";
      return;
    }

    // 페이지 렌더링
    if (matchedRoute) {
      matchedRoute.render({ params, query });
    } else {
      // 404
      document.querySelector(".page__main").innerHTML = `
        <div style="text-align: center; padding: 50px;">
          <h2>404 - Page Not Found</h2>
          <a href="#/">메인으로 돌아가기</a>
        </div>
      `;
    }

    // 네비게이션 업데이트
    this.updateNavigation();
  }

  // 경로를 정규식으로 변환
  pathToRegex(path) {
    const regexStr = path
      .replace(/\//g, "\\/")
      .replace(/:(\w+)/g, "([^\\/]+)");
    return new RegExp(`^${regexStr}$`);
  }

  // 쿼리스트링 파싱
  parseQueryString(queryString) {
    const query = {};
    if (!queryString) return query;

    const pairs = queryString.slice(1).split("&");
    pairs.forEach((pair) => {
      const [key, value] = pair.split("=");
      query[decodeURIComponent(key)] = decodeURIComponent(value || "");
    });

    return query;
  }

  // 네비게이션 메뉴 업데이트
  updateNavigation() {
    const navLinks = document.querySelectorAll(".page__nav-link");
    const isLoggedIn = Auth.isLoggedIn();

    navLinks.forEach((link) => {
      // "인증" 또는 "로그아웃" 링크 찾기
      const linkText = link.textContent.trim();
      if (linkText === "인증" || linkText === "로그아웃") {
        if (isLoggedIn) {
          // 로그인 상태
          link.textContent = "로그아웃";
          link.href = "#/logout";
          // 기존 onclick 제거
          const self = this;
          link.onclick = async (e) => {
            e.preventDefault();
            await Auth.logout();
            // 즉시 메뉴 텍스트 변경
            link.textContent = "인증";
            link.href = "#/auth";
            link.onclick = null;
            // 메인 페이지로 이동
            window.location.hash = "#/";
          };
        } else {
          // 로그아웃 상태
          link.textContent = "인증";
          link.href = "#/auth";
          link.onclick = null;
        }
      }
    });
  }

  // 프로그래매틱 네비게이션
  static navigate(path) {
    window.location.hash = `#${path}`;
  }
}

export default Router;
