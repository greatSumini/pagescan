---
name: initial-1-algorithm
description: 요구사항을 구현하기위한 구체적인 구조를 고안하여 /agent-outputs/1-structure.md 파일로 저장한다.
---

요구사항을 구현하기위한 구체적인 구조를 고안하라.

다음 순서로 작업하라.

1. /docs/{requirement,algorithm}.md 파일을 읽어 요구사항을 파악한다.
2. 이 내용을 바탕으로 구현을 위한 구체적인 구조를 고안한다.
3. 이 내용을 `/docs/structure.md` 파일로 저장한다.

주의사항:

- layered architecture를 사용한다.
- 최대한 순수함수를 분리하고, 해당 함수들에 대한 unit test를 작성한다.
- 과하게 layer를 나누지 않는다. 이 프로젝트의 목표는 MVP를 빠르게 완성하는 것이다.
- AOP 관점에서 생각한다. 한 layer에서 반복적으로 발생하는 기능은 high order function으로 분리한다.
- puppeteer를 business logic에서 분리하여 통제하는 layer를 만든다.
