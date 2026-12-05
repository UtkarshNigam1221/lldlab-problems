package messaging

import (
	"errors"
	"strings"
)

type Post struct {
	URL string
	// Body is a JSON string.
	Body string
}

// HTTPClient makes outgoing HTTP calls. This one keeps what it posted instead.
type HTTPClient struct {
	log []Post
}

func NewHTTPClient() *HTTPClient { return &HTTPClient{} }

func (c *HTTPClient) Post(url, body string) error {
	if !strings.HasPrefix(url, "https://") {
		return errors.New("Only https URLs are allowed")
	}
	c.log = append(c.log, Post{URL: url, Body: body})
	return nil
}

func (c *HTTPClient) Sent() []Post { return append([]Post{}, c.log...) }
