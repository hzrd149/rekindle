import menuRoutes from "./menu";
import lookupRoutes from "./lookup";
import extraRoutes from "./extra";

export default {
  ...menuRoutes,
  ...lookupRoutes,
  ...extraRoutes,
};
