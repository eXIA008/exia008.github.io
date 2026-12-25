const icons = import.meta.glob("../assets/tech/*.svg", {
  eager: true,
  query: "?no-inline",
  import: "default",
});

export const TechIcon = ({ name, className, style }) => (
  <img
    src={icons[`../assets/tech/${name}.svg`]}
    alt=""
    width="48"
    height="48"
    loading="lazy"
    className={className}
    style={style}
  />
);
