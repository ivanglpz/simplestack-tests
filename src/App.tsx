import { store } from "@simplestack/store";
import { useStoreValue } from "@simplestack/store/react";
import "./App.css";

// Root store definition
const ds = store({
  title: "Untitled",
  description: "Description",
  description2: "hello world",
  data: store({
    title: "Untitled",
    description: "Description",
  }),
  tags: [store("draft"), store("idea")],
  ui: store({
    locked: false,
  }),
});

// Atoms
const documentTitleAtom = ds.select("title");
const documentDesc2Atom = ds.select("description2");

const documentDataStore = ds.select("data").get();
const documentDataTitleAtom = documentDataStore.select("title");
const tagsAtom = ds.select("tags");
const lockedAtom = ds.select("ui").get().select("locked");

// Components
function App() {
  return (
    <main className="container">
      <LockToggle />
      <DocumentTitleDisplay />
      <DocumentTitleInput />
      <DataTitleDisplay />
      <DataTitleInput />
      <SyncDataTitleButton />
      <SyncBothTitlesInput />
      <FullTitleDisplay />
      <TagsDisplay />
      <AddTagButton />
    </main>
  );
}

// Display components
const DocumentTitleDisplay = () => {
  const title = useStoreValue(documentTitleAtom);
  return <p>Document title: {title}</p>;
};

const DataTitleDisplay = () => {
  const { title } = useStoreValue(documentDataStore);
  return <p>Data title: {title}</p>;
};

const FullTitleDisplay = () => {
  const docTitle = useStoreValue(documentTitleAtom);
  const dataTitle = useStoreValue(documentDataTitleAtom);
  const fullTitle = `${docTitle} | ${dataTitle}`;
  return <p>Full title: {fullTitle}</p>;
};

// Nuevo componente para cada tag
type TagItemProps = {
  tagStore: ReturnType<typeof store<string>>;
  index: number;
};

const TagItem = ({ tagStore, index }: TagItemProps) => {
  const value = useStoreValue(tagStore);
  const locked = useStoreValue(lockedAtom);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    tagStore.set(e.target.value);
  };

  return (
    <li>
      <input
        type="text"
        value={value}
        disabled={locked}
        onChange={handleChange}
      />
      <span> (#{index + 1})</span>
    </li>
  );
};

// Refactor del componente de tags
const TagsDisplay = () => {
  const tags = useStoreValue(tagsAtom);

  return (
    <ul>
      {tags.map((tagStore, i) => (
        <TagItem key={i} tagStore={tagStore} index={i} />
      ))}
    </ul>
  );
};

// Input components
const DocumentTitleInput = () => {
  const title = useStoreValue(documentTitleAtom);
  const locked = useStoreValue(lockedAtom);
  return (
    <input
      type="text"
      value={title}
      disabled={locked}
      onChange={(e) => documentTitleAtom.set(e.target.value)}
    />
  );
};

const DataTitleInput = () => {
  const title = useStoreValue(documentDataTitleAtom);
  const locked = useStoreValue(lockedAtom);
  return (
    <input
      type="text"
      value={title}
      disabled={locked}
      onChange={(e) => documentDataTitleAtom.set(e.target.value)}
    />
  );
};

// Sync functions and components
const syncDataTitleWithDocumentTitle = () => {
  documentDataTitleAtom.set(documentTitleAtom.get());
};

const SyncDataTitleButton = () => {
  return (
    <button onClick={syncDataTitleWithDocumentTitle}>
      Sync Data Title with Document Title
    </button>
  );
};

const SyncBothTitlesInput = () => {
  const title = useStoreValue(documentDesc2Atom);
  const locked = useStoreValue(lockedAtom);
  return (
    <input
      type="text"
      value={title}
      disabled={locked}
      onChange={(e) => {
        const newTitle = e.target.value;
        documentDesc2Atom.set(newTitle);
        documentTitleAtom.set(newTitle);
        documentDataTitleAtom.set(newTitle);
      }}
    />
  );
};

// Extra components
const AddTagButton = () => {
  const tags = useStoreValue(tagsAtom);
  return (
    <button
      onClick={() => tagsAtom.set([...tags, store(`tag-${tags.length + 1}`)])}
    >
      Add Tag
    </button>
  );
};

const LockToggle = () => {
  const locked = useStoreValue(lockedAtom);
  return (
    <button onClick={() => lockedAtom.set(!locked)}>
      {locked ? "Unlock Editing" : "Lock Editing"}
    </button>
  );
};

export default App;
