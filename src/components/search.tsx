import { useStaticSearch } from "fumadocs-core/search/client";
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  TagsList,
  TagsListItem,
  type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import { useState } from "react";
import { publicPath, searchPath, sections } from "../lib/site";

const scopes = [
  { value: "", name: "全部" },
  ...sections.map((value) => ({ value, name: value })),
];

export default function SiteSearch(props: SharedProps) {
  const [tag, setTag] = useState("");
  const search = useStaticSearch({ from: publicPath(searchPath), tag });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
        <SearchDialogFooter>
          <TagsList
            role="group"
            aria-label="搜索范围"
            tag={tag}
            onTagChange={(value) => setTag(value ?? "")}
            onKeyDownCapture={(event) => {
              // Keep Enter on a filter from opening the first search result.
              if (event.key === "Enter") event.stopPropagation();
            }}
          >
            {scopes.map(({ value, name }) => (
              <TagsListItem
                key={value}
                value={value}
                tabIndex={0}
                aria-pressed={value === tag}
              >
                {name}
              </TagsListItem>
            ))}
          </TagsList>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  );
}
