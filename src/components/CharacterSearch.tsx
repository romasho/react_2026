interface Props {
  search: string | undefined;
  onSearch: (value: string) => void;
}

export function CharacterSearch({ search, onSearch }: Props) {
  return (
    <search>
      <form
        key={search}
        onSubmit={(event) => {
          event.preventDefault();
          onSearch(String(new FormData(event.currentTarget).get('name')).trim());
        }}
      >
        <input
          type="search"
          aria-label="Character name"
          name="name"
          defaultValue={search}
          placeholder="Character name"
        />
        <button>Search</button>
      </form>
    </search>
  );
}
