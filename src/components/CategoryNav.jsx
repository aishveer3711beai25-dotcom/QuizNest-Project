function CategoryNav() {
  const categories = [
    { id: "all", label: "All Quizzes", icon: "fa-house" },
    { id: "art-literature", label: "Art & Literature", icon: "fa-palette" },
    { id: "entertainment", label: "Entertainment", icon: "fa-star" },
    { id: "geography", label: "Geography", icon: "fa-earth-americas" },
    { id: "history", label: "History", icon: "fa-landmark" },
    { id: "languages", label: "Languages", icon: "fa-comment" },
    { id: "science-nature", label: "Science & Nature", icon: "fa-leaf" },
    { id: "sports", label: "Sports", icon: "fa-basketball" },
    { id: "trivia", label: "Trivia", icon: "fa-puzzle-piece" }
  ];

  const currentCategory = window.location.hash.startsWith("#/category/")
    ? window.location.hash.replace("#/category/", "")
    : "all";

  return (
    <nav className="category-nav" aria-label="Quiz categories">
      {categories.map((category) => (
        <a
          key={category.id}
          href={
            category.id === "all"
              ? "#/"
              : `#/category/${category.id}`
          }
          className={currentCategory === category.id ? "active" : ""}
          data-category={category.id}
        >
          <i
            className={`fa-solid ${category.icon}`}
          ></i>
          <span>{category.label}</span>
        </a>
      ))}
    </nav>
  );
}

export default CategoryNav;
