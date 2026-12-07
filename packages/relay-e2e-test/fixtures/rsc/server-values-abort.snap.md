## Console

```
error:  Server  Error: serverQuery: The request was cancelled.

The above error occurred in the <Card> component.

React will try to recreate this component tree from scratch using the error boundary you provided, Boundary.

```

## Server Console

```
rsc: serverQuery: The request was cancelled.
rsc: label settled
```

## Network

```
GET / -> 200 text/html
```

## Browser Modules

```
fixture:template/Card.tsx
fixture:template/Toggle.tsx
fixture:template/__generated__/Card_user.graphql.ts
```

## SSR HTML

```html
<main><h1>Ada</h1><button>Show card</button></main>
```

## HTML

```html
<main><h1>Ada</h1><p>Card failed</p></main>
```
