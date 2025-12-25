import API from "./api.js";

// 인증 관리
class Auth {
  // 현재 사용자 정보 가져오기
  static getCurrentUser() {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  }

  // 로그인 상태 확인
  static isLoggedIn() {
    return !!localStorage.getItem("accessToken");
  }

  // 로그인
  static async login(email, password) {
    try {
      const data = await API.post("/login", { email, password });

      // 토큰 저장
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // 회원가입
  static async register(email, username, password) {
    try {
      const data = await API.post("/register", { email, username, password });
      return { success: true, message: data.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // 로그아웃
  static async logout() {
    try {
      await API.post("/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // 로컬 스토리지 정리
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
    }
  }

  // 사용자 정보 새로고침
  static async refreshUserInfo() {
    try {
      const data = await API.get("/user");
      localStorage.setItem("user", JSON.stringify(data));
      return data;
    } catch (error) {
      console.error("Failed to refresh user info:", error);
      return null;
    }
  }
}

export default Auth;
