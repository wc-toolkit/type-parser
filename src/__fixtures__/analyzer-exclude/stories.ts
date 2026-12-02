type StoryRecursive = {
  next?: StoryRecursive;
  label: string;
};

export type StoryRecursiveAlias = StoryRecursive;
