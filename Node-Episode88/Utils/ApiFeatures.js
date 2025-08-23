class APIFeatures {
  constructor(query, queryString) {
    this.query = query; // Mongoose query
    this.queryString = queryString; // Express req.query
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields'];
    excludedFields.forEach(el => delete queryObj[el]);

    let queryStr = JSON.stringify(queryObj).replace(
      /\b(gte|gt|lte|lt)\b/g,
      match => `$${match}`
    );

    const parsedFilter = JSON.parse(queryStr);

    // Auto-convert number strings to actual numbers
    for (let key in parsedFilter) {
      if (typeof parsedFilter[key] === 'object') {
        for (let op in parsedFilter[key]) {
          const val = parsedFilter[key][op];
          if (!isNaN(val)) parsedFilter[key][op] = Number(val);
        }
      } else if (!isNaN(parsedFilter[key])) {
        parsedFilter[key] = Number(parsedFilter[key]);
      }
    }

    console.log('🔍 Filter fields after parsing:', parsedFilter);

    this.query = this.query.find(parsedFilter);
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      console.log('🔽 Sorting by:', sortBy);
      this.query = this.query.sort(sortBy);
    } else {
      console.log('🕒 Default sorting by -createdAt');
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      console.log('📌 Limiting fields to:', fields);
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate() {
    const page = +this.queryString.page || 1;
    const limit = +this.queryString.limit || 20;
    const skip = (page - 1) * limit;

    console.log(`📄 Pagination → page: ${page}, limit: ${limit}, skip: ${skip}`);

    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

module.exports = APIFeatures;
