/// <reference types="svelte" />
/// <reference types="vite/client" />
/// <reference types="@sveltejs/kit" />

declare global {
	namespace App {
		interface PageState {
			project?: string;
		}
	}
}

export {};
