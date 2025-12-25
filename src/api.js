// API 기본 설정
const API_BASE_URL = "http://113.198.66.75:13136";

// API 유틸리티 함수
class API {
  // GET 요청
  static async get(endpoint, options = {}) {
    const token = localStorage.getItem("accessToken");
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "GET",
        headers,
        credentials: "include", // 쿠키 포함
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error("API GET Error:", error);
      throw error;
    }
  }

  // POST 요청
  static async post(endpoint, data, options = {}) {
    const token = localStorage.getItem("accessToken");
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify(data),
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error("API POST Error:", error);
      throw error;
    }
  }

  // DELETE 요청
  static async delete(endpoint, options = {}) {
    const token = localStorage.getItem("accessToken");
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error("API DELETE Error:", error);
      throw error;
    }
  }

  // 응답 처리
  static async handleResponse(response) {
    // 204 No Content (삭제 성공 등)
    if (response.status === 204) {
      return { success: true };
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const data = await response.json();

      if (!response.ok) {
        // 401 Unauthorized - 토큰 만료
        if (response.status === 401) {
          // 토큰 갱신 시도
          const refreshed = await this.refreshToken();
          if (!refreshed) {
            // 갱신 실패 시 로그아웃
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
            window.location.hash = "#/auth";
            throw new Error("인증이 만료되었습니다. 다시 로그인해주세요.");
          }
        }
        throw new Error(data.message || "API 요청 실패");
      }

      return data;
    }

    if (!response.ok) {
      throw new Error("API 요청 실패");
    }

    return response;
  }

  // 토큰 갱신
  static async refreshToken() {
    try {
      const response = await fetch(`${API_BASE_URL}/token`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("accessToken", data.accessToken);
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error("Token refresh failed:", error);
      return false;
    }
  }
}

export default API;
