import articles from "./home";
import article from "./article";

export default {
  "/articles": articles,
  "/articles/:naddr": article,
};
