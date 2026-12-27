.PHONY: gates impl review
gates:
	echo "definí acá tus tests+lint"
impl:
	harness . impl $(TASK)
review:
	harness . review $(TASK)
