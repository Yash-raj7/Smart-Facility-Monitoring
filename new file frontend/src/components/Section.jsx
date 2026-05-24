function Section({ title, children }) {
  return (
    <section>
      <h3>{title}</h3>
      {children}
      <hr />
    </section>
  );
}

export default Section;
