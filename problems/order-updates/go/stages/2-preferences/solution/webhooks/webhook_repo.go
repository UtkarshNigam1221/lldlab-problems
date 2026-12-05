package webhooks

import "fmt"

type Webhook struct {
	ID  string
	URL string
	// Types are the order events the merchant asked for.
	Types []string
}

// Repo keeps the webhooks merchants have registered, in the order they registered them.
type Repo struct {
	hooks []Webhook
	next  int
}

func NewRepo() *Repo { return &Repo{next: 1} }

func (r *Repo) Add(url string, types []string) string {
	id := fmt.Sprintf("wh%d", r.next)
	r.next++
	r.hooks = append(r.hooks, Webhook{ID: id, URL: url, Types: append([]string{}, types...)})
	return id
}

func (r *Repo) Remove(id string) {
	kept := []Webhook{}
	for _, h := range r.hooks {
		if h.ID != id {
			kept = append(kept, h)
		}
	}
	r.hooks = kept
}

func (r *Repo) All() []Webhook {
	out := make([]Webhook, len(r.hooks))
	for i, h := range r.hooks {
		out[i] = Webhook{ID: h.ID, URL: h.URL, Types: append([]string{}, h.Types...)}
	}
	return out
}
